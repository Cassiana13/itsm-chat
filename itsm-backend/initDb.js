// initDb.js
import { openDb } from "./config/database.js";

async function init() {
  const db = await openDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      ticketNumber TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'open',
      user TEXT DEFAULT 'System',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  console.log("✅ Database initialized and tables created.");
}

init().catch((err) => {
  console.error("❌ Error initializing database:", err);
});
