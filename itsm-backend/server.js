// backend/server.js
import "./config/env.js"; // DEVE ser o primeiro import — carrega o .env antes de tudo

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import eventsRoutes from "./routes/events.js";
import ticketRoutes from "./routes/ticket.js";
import zabbixRoutes from "./routes/zabbix.js";
import { AIService } from "./services/aiService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.static(path.join(__dirname, "../frontend/build")));

app.use("/api/events", eventsRoutes);
app.use("/api", zabbixRoutes);
app.use("/api/incidents", ticketRoutes);
app.use("/api/tickets", ticketRoutes);

app.post("/api/ai/chat", async (req, res) => {
  const { text, history = [] } = req.body;
  if (!text)
    return res.status(400).json({ error: "Campo 'text' é obrigatório." });
  try {
    const resposta = await AIService.processarConversa(text, history);
    res.json(resposta);
  } catch (error) {
    console.error("❌ Erro na IA:", error.message);
    res.status(500).json({
      answer: "Erro interno. Tente novamente.",
      isReadyToCreateTicket: false,
    });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "online", timestamp: new Date().toISOString() });
});

app.get("/{*path}", (req, res) => {
  if (!req.path.startsWith("/api")) {
    res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
  } else {
    res.status(404).json({ error: "Rota não encontrada." });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(
    `📡 Frontend: ${process.env.FRONTEND_URL || "http://localhost:3000"}`,
  );
  console.log(
    `🤖 Groq API: ${process.env.GROQ_API_KEY ? "✅ configurada" : "❌ não encontrada"}`,
  );
});
