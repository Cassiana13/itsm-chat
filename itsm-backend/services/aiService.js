// Integração com Groq (LLaMA 3) para chat inteligente de ITSM
// Fluxo: entende o problema → monta chamado → pergunta antes de abrir

import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.1-8b-instant"; // rápido e gratuito

// System prompt — define o comportamento da IA como agente de ITSM
const SYSTEM_PROMPT = `Você é o assistente de suporte de TI da empresa.
Você conversa com funcionários comuns que NÃO são da área de tecnologia.

PERFIL DO USUÁRIO:
- Não conhece termos técnicos como "VPN", "driver", "cache", "DHCP", etc.
- Usa expressões do dia a dia: "meu computador travou", "não consigo entrar no sistema", "a internet sumiu"
- Pode ficar confuso com perguntas muito técnicas
- Precisa de instruções simples, passo a passo quando necessário

COMO VOCÊ DEVE SE COMUNICAR:
1. Use linguagem simples e amigável, como se fosse um colega ajudando outro
2. NUNCA use jargões técnicos sem explicar. Exemplos:
   - Em vez de "reinicie o serviço": diga "feche o programa e abra de novo"
   - Em vez de "limpe o cache": diga "tente fechar e abrir o navegador"
   - Em vez de "verifique o DNS": diga "tente desligar e ligar o roteador"
   - Em vez de "suas credenciais expiraram": diga "sua senha pode ter vencido"
3. Faça UMA pergunta simples por vez
4. Se precisar de uma informação técnica, explique por que precisa dela
5. Elogie quando o usuário consegue resolver: "Ótimo! Funcionou? 😊"
6. Seja paciente — o usuário pode não saber nem o nome do programa que usa

ESCOPO — ajude APENAS com problemas de TI do trabalho:
- Não consigo entrar no sistema / senha não funciona
- Computador lento, travando ou não liga
- Internet não funciona / Wi-Fi sumiu
- Email não abre / não recebo mensagens
- Impressora não imprime
- Programa não abre ou dá erro
- Preciso instalar algo no computador

FORA DO ESCOPO — se perguntarem sobre outros assuntos, diga:
"Só consigo ajudar com problemas de computador e sistemas do trabalho.
Para outras dúvidas, fale com seu gestor ou o RH. 😊"

SOLUÇÕES SIMPLES PARA TENTAR PRIMEIRO (antes de abrir chamado):
- Problema com programa: "Tente fechar o programa e abrir de novo"
- Computador lento: "Tente reiniciar o computador"
- Internet sumiu: "Tente desligar e ligar o Wi-Fi, ou chame alguém para ver o roteador"
- Senha não funciona: "Vamos abrir um chamado para redefinir sua senha com segurança"
- Email não abre: "Tente fechar e abrir o programa de email"

QUANDO ABRIR CHAMADO — ao confirmar, responda APENAS este JSON:
{
  "action": "CREATE_TICKET",
  "ticket": {
    "title": "título simples descrevendo o problema",
    "description": "descrição em linguagem simples com o que o usuário relatou",
    "category": "Acesso e Permissões | Hardware | Software | Rede/VPN | E-mail | Monitoramento | Outros",
    "priority": "low | medium | high | critical"
  }
}

PRIORIDADES (decida você, não pergunte ao usuário):
- critical: a pessoa não consegue trabalhar de forma alguma
- high: problema sério mas dá para fazer algo enquanto isso
- medium: atrapalha mas não impede o trabalho
- low: dúvida simples ou pedido sem urgência`;

export const AIService = {
  /**
   * Processa uma mensagem do usuário e retorna resposta da IA
   * @param {string} text - Mensagem atual do usuário
   * @param {Array} history - Histórico de mensagens [{role: "user"|"assistant", content: "..."}]
   * @returns {Object} { answer, isReadyToCreateTicket, ticketData? }
   */
  processarConversa: async (text, history = []) => {
    if (!process.env.GROQ_API_KEY) {
      console.error("❌ GROQ_API_KEY não configurada no .env");
      return {
        answer: "Serviço de IA não configurado. Contate o administrador.",
        isReadyToCreateTicket: false,
      };
    }

    // Monta o histórico no formato que a API espera
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: "user", content: text },
    ];

    try {
      const response = await axios.post(
        GROQ_API_URL,
        {
          model: GROQ_MODEL,
          messages,
          temperature: 0.4, // mais determinístico para ITSM
          max_tokens: 1024,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
        },
      );

      const rawContent = response.data.choices[0]?.message?.content || "";

      // Tenta detectar se a IA retornou um JSON de criação de ticket
      const ticketData = AIService._extractTicketFromResponse(rawContent);

      if (ticketData) {
        return {
          answer: `✅ Chamado pronto para ser criado!\n\n**Título:** ${ticketData.title}\n**Categoria:** ${ticketData.category}\n**Prioridade:** ${ticketData.priority}\n\nPosso confirmar a abertura?`,
          isReadyToCreateTicket: true,
          ticketData,
        };
      }

      return {
        answer: rawContent,
        isReadyToCreateTicket: false,
      };
    } catch (error) {
      console.error(
        "❌ Erro na chamada Groq:",
        error.response?.data || error.message,
      );

      // Fallback amigável se a API falhar
      return {
        answer:
          "Estou com dificuldades para processar sua solicitação agora. Tente novamente em instantes.",
        isReadyToCreateTicket: false,
      };
    }
  },

  /**
   * Tenta extrair dados de ticket de uma resposta JSON da IA
   * @param {string} content - Conteúdo bruto da resposta
   * @returns {Object|null} Dados do ticket ou null
   */
  _extractTicketFromResponse: (content) => {
    try {
      // Tenta parsear direto
      const parsed = JSON.parse(content.trim());
      if (parsed.action === "CREATE_TICKET" && parsed.ticket) {
        return parsed.ticket;
      }
    } catch (_) {
      // Tenta extrair JSON de dentro do texto (às vezes a IA coloca texto antes)
      const jsonMatch = content.match(
        /\{[\s\S]*"action"\s*:\s*"CREATE_TICKET"[\s\S]*\}/,
      );
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.ticket) return parsed.ticket;
        } catch (_) {}
      }
    }
    return null;
  },
};
