CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    ticketNumber TEXT NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'open',
    user TEXT DEFAULT 'Usuário Anônimo',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
);
