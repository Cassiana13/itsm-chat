class ApiService {
  constructor() {
    this.baseURL = "http://localhost:3001/api";
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    };

    if (config.body && typeof config.body === "object") {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`Falha na requisição [${endpoint}]:`, error);
      throw error;
    }
  }

  // IA: envia mensagem e histórico de conversa
  async chatWithAI(text, history = []) {
    return this.request("/ai/chat", {
      method: "POST",
      body: { text, history },
    });
  }

  // Tickets: buscar todos
  async getTickets() {
    return this.request("/tickets");
  }

  // Tickets: criar novo
  async createTicket(ticketData) {
    return this.request("/tickets", {
      method: "POST",
      body: ticketData,
    });
  }

  // Tickets: atualizar por ID
  async updateTicket(id, updates) {
    return this.request(`/tickets/${id}`, {
      method: "PUT",
      body: updates,
    });
  }
}

export default new ApiService();
