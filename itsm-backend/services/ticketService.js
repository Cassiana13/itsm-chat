import { v4 as uuidv4 } from "uuid";
import { openDb } from "../config/database.js";

// Abre conexão uma vez e reutiliza
let _db = null;
async function getDb() {
  if (!_db) {
    _db = await openDb();
  }
  return _db;
}

const INSERT_TICKET_SQL = `
  INSERT INTO tickets (id, ticketNumber, category, title, description, priority, status, user, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

function buildTicketValues(ticket) {
  return [
    ticket.id,
    ticket.ticketNumber,
    ticket.category,
    ticket.title,
    ticket.description,
    ticket.priority,
    ticket.status,
    ticket.user,
    ticket.createdAt,
    ticket.updatedAt,
  ];
}

export const TicketService = {
  mapSeverityToPriority: (severity) => {
    const priorityMap = {
      Disaster: "critical",
      High: "high",
      Average: "medium",
      Warning: "medium",
      Information: "low",
      "Not classified": "low",
    };
    return priorityMap[severity] || "medium";
  },

  criarTicketZabbix: async (alertData) => {
    const db = await getDb();
    const now = new Date().toISOString();

    const ticket = {
      id: uuidv4(),
      ticketNumber: `TKT-${Date.now()}`,
      category: "Monitoring",
      title: `[Zabbix] ${alertData.trigger}`,
      description: `Host: ${alertData.host} | Severity: ${alertData.severity} | ${alertData.message}`,
      priority: TicketService.mapSeverityToPriority(alertData.severity),
      status: "open",
      user: "Zabbix Monitor",
      createdAt: now,
      updatedAt: now,
    };

    await db.run(INSERT_TICKET_SQL, buildTicketValues(ticket));
    return ticket;
  },

  criarTicket: async (data) => {
    const db = await getDb();
    const now = new Date().toISOString();

    const ticket = {
      id: uuidv4(),
      ticketNumber: `TKT-${Date.now()}`,
      category: data.category,
      title: data.title,
      description: data.description,
      priority: data.priority || "medium",
      status: "open",
      user: data.user || "Sistema",
      createdAt: now,
      updatedAt: now,
    };

    await db.run(INSERT_TICKET_SQL, buildTicketValues(ticket));
    return ticket;
  },

  listarTickets: async () => {
    const db = await getDb();
    return db.all("SELECT * FROM tickets ORDER BY createdAt DESC");
  },

  obterTicket: async (id) => {
    const db = await getDb();
    return db.get("SELECT * FROM tickets WHERE id = ? OR ticketNumber = ?", [
      id,
      id,
    ]);
  },

  atualizarTicket: async (id, updates) => {
    const db = await getDb();
    const ticket = await TicketService.obterTicket(id);
    if (!ticket) return null;

    const updated = {
      ...ticket,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await db.run(
      `UPDATE tickets 
       SET category = ?, title = ?, description = ?, priority = ?, status = ?, user = ?, updatedAt = ?
       WHERE id = ?`,
      [
        updated.category,
        updated.title,
        updated.description,
        updated.priority,
        updated.status,
        updated.user,
        updated.updatedAt,
        ticket.id,
      ],
    );

    return updated;
  },
};
