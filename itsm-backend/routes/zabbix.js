import express from "express";
import { TicketService } from "../services/ticketService.js";
import { SlackService } from "../services/slackService.js";
import { SSEService } from "../services/sseService.js";

const router = express.Router();

router.post("/zabbix-alert", async (req, res) => {
  console.log("=== REQUISIÇÃO RECEBIDA DO ZABBIX ===");
  console.log("Headers:", req.headers);
  console.log("Body:", JSON.stringify(req.body, null, 2));
  console.log("=====================================");

  try {
    const alert = req.body;

    if (!alert || !alert.host || !alert.trigger) {
      console.error("Dados incompletos recebidos:", alert);
      return res.status(400).json({
        success: false,
        error: "Dados do alerta incompletos",
        received: alert,
      });
    }

    const alertData = {
      host: alert.host || "Host não informado",
      trigger: alert.trigger || "Trigger não informada",
      status: alert.status || "Status não informado",
      severity: alert.severity || "Severidade não informada",
      message: alert.message || "Mensagem não informada",
      time: alert.time || new Date().toISOString(),
    };

    // 1. Cria o ticket no banco de dados
    const newTicket = await TicketService.criarTicketZabbix(alertData);

    // 2. Notifica o Frontend em tempo real (SSE)
    SSEService.notifyNewTicket(newTicket);

    // 3. Envia o alerta para o canal do Slack
    await SlackService.enviarSlack(alertData, newTicket.ticketNumber);

    res.status(201).json({
      success: true,
      ticketNumber: newTicket.ticketNumber,
      ticket: newTicket,
    });
  } catch (err) {
    console.error("ERRO AO PROCESSAR ALERTA DO ZABBIX:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
