# 🖥️ ITSM Chat — Service Desk Inteligente

> Sistema de Service Desk corporativo com IA integrada, monitoramento em tempo real via Zabbix e notificações no Slack.

[![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://reactjs.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)](https://docker.com)
[![Groq](https://img.shields.io/badge/IA-Groq%20LLaMA%203-orange)](https://groq.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## 📋 Sobre o Projeto

Este projeto nasceu da interseção entre **Governança de TI** e **desenvolvimento de software** — construído por um profissional que vive os dois mundos no dia a dia.

A ideia central é simples: transformar boas práticas de ITSM em código funcional. O sistema implementa na prática os conceitos do **ITIL v4** — gestão de incidentes, catálogo de serviços, fluxo de atendimento e rastreabilidade de chamados — em uma plataforma moderna com IA e monitoramento integrados.

### 🏛️ Contexto de Governança de TI

O ITSM (IT Service Management) é o conjunto de práticas que define como a TI entrega e gerencia serviços para o negócio. O **ITIL (Information Technology Infrastructure Library)** é o framework mais adotado globalmente para estruturar esses processos.

Este projeto endereça diretamente três processos centrais do ITIL:

**Gestão de Incidentes** — qualquer interrupção não planejada que afeta a operação vira um ticket rastreável com prioridade, categoria e SLA implícito. Alertas do Zabbix se tornam incidentes automaticamente, eliminando o gap entre monitoramento e atendimento.

**Catálogo de Serviços** — os usuários não precisam saber "o que abrir" — o catálogo organiza os serviços disponíveis de forma intuitiva, orientando o usuário ao tipo correto de chamado antes mesmo de descrever o problema.

**Central de Serviços (Service Desk)** — o chat com IA atua como primeiro nível de atendimento (N1), tentando resolver o problema na hora ou coletando as informações necessárias antes de escalar para a equipe técnica.

> 💡 **Nota sobre evolução:** Este é um projeto em desenvolvimento contínuo. O objetivo é expandir gradualmente para cobrir outros processos ITIL como Gestão de Mudanças (com fluxo de aprovação CAB), Gestão de Problemas (análise de causa raiz) e Gestão de Ativos (CMDB integrado). A base técnica já foi pensada para suportar essa evolução.

### 🎯 Problemas que resolve

- Usuários sem conhecimento técnico que não sabem descrever um problema de TI
- Alertas do Zabbix que ficam perdidos sem gerar ação rastreável
- Falta de visibilidade centralizada dos chamados em andamento
- Gap entre monitoramento de infraestrutura e atendimento ao usuário
- Processo manual e desorganizado de abertura de tickets

---

## ✨ Funcionalidades

- 💬 **Chat com IA** — assistente virtual em linguagem simples para usuários não técnicos
- 🎫 **Abertura de chamados** — via chat, catálogo de serviços ou alertas automáticos do Zabbix
- 📊 **Dashboard em tempo real** — estatísticas de chamados com dados reais do banco
- 🔔 **Notificações Slack** — alertas enviados automaticamente para o canal da equipe
- ⚡ **SSE (Server-Sent Events)** — novos tickets do Zabbix aparecem sem recarregar a página
- 🔍 **Busca e filtros** — por status, prioridade, título ou número do chamado
- 🐳 **Docker** — toda a infraestrutura containerizada

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                   │
│  Dashboard │ Catálogo │ Tickets │ Chat Widget (IA)   │
└──────────────────┬──────────────────────────────────┘
                   │ HTTP / SSE
┌──────────────────▼──────────────────────────────────┐
│               Backend (Node.js + Express)            │
│  /api/tickets │ /api/ai/chat │ /api/zabbix-alert     │
├─────────────┬──────────────┬───────────────────────  │
│ ticketService│  aiService   │ slackService            │
│   SQLite    │  Groq API    │  Slack Webhook          │
└─────────────┴──────────────┴───────────────────────  ┘
                   ▲
                   │ Webhook POST
┌──────────────────┴──────────────────────────────────┐
│                  Zabbix (Docker)                     │
│         Monitoramento de infraestrutura              │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Stack Tecnológica

**Frontend**
- React 19 + React Router
- Tailwind CSS
- Server-Sent Events (SSE)

**Backend**
- Node.js 20 + Express 5
- SQLite (better-sqlite3)
- Groq API (LLaMA 3)

**Infraestrutura**
- Docker + Docker Compose
- Zabbix 6.4 (monitoramento)
- Slack (notificações)

---

## 🚀 Como Rodar

### Pré-requisitos

- [Node.js 20+](https://nodejs.org)
- [Docker Desktop](https://docker.com/products/docker-desktop)
- Conta gratuita no [Groq](https://console.groq.com) para a API key
- Webhook do Slack (opcional)

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/itsm-chat.git
cd itsm-chat
```

### 2. Configure as variáveis de ambiente

```bash
# Backend
cp itsm-backend/.env.example itsm-backend/.env
```

Edite o `itsm-backend/.env`:

```env
PORT=3001
FRONTEND_URL=http://localhost:3000
GROQ_API_KEY=gsk_sua_chave_aqui
SLACK_WEBHOOK=https://hooks.slack.com/services/xxx/yyy/zzz
```

### 3. Instale as dependências

```bash
# Backend
cd itsm-backend
npm install

# Frontend
cd ../itsm-chat
npm install
```

### 4. Inicialize o banco de dados

```bash
cd itsm-backend
npm run db:init
```

### 5. Rode em modo desenvolvimento

```bash
# Terminal 1 — Backend
cd itsm-backend
npm run dev

# Terminal 2 — Frontend
cd itsm-chat
npm start
```

Acesse: **http://localhost:3000**

---

## 🐳 Rodando com Docker

### Infraestrutura (Zabbix + GLPI + Metabase)

```bash
# Configure as variáveis
cp .env.example .env

# Sobe a infraestrutura
docker compose up -d
```

| Serviço | URL |
|---------|-----|
| Zabbix Web | http://localhost:8080 |
| GLPI | http://localhost:8081 |
| Metabase | http://localhost:3002 |

### Aplicação ITSM

```bash
docker compose -f docker-compose.itsm.yml up -d
```

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001 |
| Health Check | http://localhost:3001/health |

---

## 🔗 Integração com Zabbix

Para receber alertas automáticos do Zabbix:

1. Acesse **Alerts → Media types → Create media type**
2. Tipo: **Webhook**
3. Cole o script de integração (veja `docs/zabbix-webhook.js`)
4. Configure a **Action** para disparar o webhook em alertas

Quando um alerta disparar, o sistema automaticamente:
- Cria um ticket no banco de dados
- Notifica o frontend via SSE (aparece em tempo real)
- Envia mensagem no Slack

---

## 📁 Estrutura do Projeto

```
itsm-chat/                    # Monorepo
├── itsm-backend/             # API Node.js
│   ├── config/
│   │   ├── database.js       # Conexão SQLite
│   │   └── env.js            # Carregamento de variáveis
│   ├── routes/
│   │   ├── ticket.js         # CRUD de tickets
│   │   ├── zabbix.js         # Webhook do Zabbix
│   │   └── events.js         # SSE em tempo real
│   ├── services/
│   │   ├── aiService.js      # Integração Groq/LLaMA 3
│   │   ├── ticketService.js  # Lógica de negócio
│   │   ├── slackService.js   # Notificações Slack
│   │   └── sseService.js     # Server-Sent Events
│   ├── server.js
│   └── Dockerfile
│
├── itsm-chat/                # Frontend React
│   ├── src/
│   │   ├── components/       # TicketCard, Header, Sidebar...
│   │   ├── pages/            # Home, Catalog, Tickets, Chat
│   │   ├── services/         # apiService, chatService
│   │   └── utils/            # statusUtils
│   ├── nginx.conf
│   └── Dockerfile
│
├── docker-compose.yml        # Infraestrutura (Zabbix + GLPI)
├── docker-compose.itsm.yml   # Aplicação ITSM
└── init-postgres.sql         # Setup inicial do banco
```

---

## 📸 Screenshots

> *Em breve — adicione prints do dashboard, chat e tela de tickets aqui*

---

## 🗺️ Roadmap

- [ ] Autenticação de usuários (JWT)
- [ ] Troca do SQLite por PostgreSQL em produção
- [ ] Integração com GLPI para espelhamento de chamados
- [ ] Dashboard Metabase com métricas de SLA
- [ ] Histórico de conversas do chat
- [ ] App mobile (React Native)

---

## 👨‍💻 Sobre o Autor

Profissional de **Governança de TI** com foco em ITSM, monitoramento e automação de processos. Este projeto une experiência em infraestrutura com desenvolvimento full stack para resolver problemas reais do Service Desk corporativo.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Conectar-blue?logo=linkedin)](https://linkedin.com/in/seu-perfil)
[![GitHub](https://img.shields.io/badge/GitHub-Seguir-black?logo=github)](https://github.com/seu-usuario)

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 🌐 English Summary

**ITSM Chat** is a corporate Service Desk system built with React and Node.js, featuring:

- AI-powered chat assistant (Groq/LLaMA 3) for non-technical users
- Automatic ticket creation from Zabbix alerts via webhook
- Real-time ticket updates using Server-Sent Events (SSE)
- Slack notifications for new alerts
- Full Docker Compose setup for easy deployment

**Tech stack:** React 19, Node.js 20, Express 5, SQLite, Groq API, Zabbix 6.4, Docker

> *Built by an IT Governance professional to bridge the gap between infrastructure monitoring and end-user support.*
