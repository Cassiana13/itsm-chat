import ApiService from "./apiService";

// Palavras que indicam confirmação do usuário
const CONFIRMATION_WORDS = [
  "sim",
  "pode",
  "confirmo",
  "ok",
  "isso",
  "abre",
  "criar",
  "yes",
  "confirmar",
];
const DENIAL_WORDS = [
  "não",
  "nao",
  "cancela",
  "cancelar",
  "errado",
  "volta",
  "no",
];

export const ChatService = {
  /**
   * Verifica se a mensagem é uma confirmação
   */
  isConfirmation: (text) => {
    const lower = text.toLowerCase().trim();
    return CONFIRMATION_WORDS.some((word) => lower.includes(word));
  },

  /**
   * Verifica se a mensagem é uma negação
   */
  isDenial: (text) => {
    const lower = text.toLowerCase().trim();
    return DENIAL_WORDS.some((word) => lower.includes(word));
  },

  /**
   * Processa uma mensagem e retorna o próximo estado do chat
   * @param {string} text - Mensagem do usuário
   * @param {Array} history - Histórico de mensagens
   * @param {Object|null} pendingTicket - Ticket aguardando confirmação
   * @returns {Object} { botMessage, newHistory, ticketCreated, pendingTicket }
   */
  processMessage: async (text, history, pendingTicket) => {
    // Se há um ticket pendente aguardando confirmação
    if (pendingTicket) {
      if (ChatService.isConfirmation(text)) {
        // Usuário confirmou — cria o ticket
        try {
          const result = await ApiService.createTicket({
            ...pendingTicket,
            user: "Usuário Chat",
          });

          return {
            botMessage: `🎫 Chamado **${result.ticket.ticketNumber}** criado com sucesso!\n\nVocê pode acompanhar o andamento em **Meus Chamados**. Nossa equipe entrará em contato em breve.`,
            ticketCreated: result.ticket,
            pendingTicket: null,
            newHistory: [
              ...history,
              { role: "user", content: text },
              {
                role: "assistant",
                content: `Chamado ${result.ticket.ticketNumber} criado.`,
              },
            ],
          };
        } catch (error) {
          return {
            botMessage:
              "❌ Tive um problema ao criar o chamado. Tente novamente.",
            ticketCreated: null,
            pendingTicket,
            newHistory: history,
          };
        }
      }

      if (ChatService.isDenial(text)) {
        return {
          botMessage:
            "Tudo bem! Se precisar de mais alguma coisa, é só me dizer. 😊",
          ticketCreated: null,
          pendingTicket: null,
          newHistory: [
            ...history,
            { role: "user", content: text },
            {
              role: "assistant",
              content: "Abertura de chamado cancelada pelo usuário.",
            },
          ],
        };
      }
    }

    // Mensagem normal — envia para a IA
    try {
      const aiResponse = await ApiService.chatWithAI(text, history);
      const newHistory = [
        ...history,
        { role: "user", content: text },
        { role: "assistant", content: aiResponse.answer },
      ];

      return {
        botMessage: aiResponse.answer,
        ticketCreated: null,
        pendingTicket: aiResponse.isReadyToCreateTicket
          ? aiResponse.ticketData
          : null,
        newHistory,
      };
    } catch (error) {
      return {
        botMessage: "Não consegui processar sua mensagem. Tente novamente.",
        ticketCreated: null,
        pendingTicket: null,
        newHistory: history,
      };
    }
  },

  /**
   * Cria a mensagem inicial de boas-vindas
   */
  getWelcomeMessage: () => ({
    id: "welcome",
    role: "assistant",
    content:
      "Olá! 👋 Tudo bem?\n\nSou o assistente de suporte de TI da empresa. Pode me contar o que está acontecendo com seu computador ou sistema — pode falar do seu jeito mesmo, sem precisar usar termos técnicos! 😊",
    timestamp: new Date().toISOString(),
  }),
};
