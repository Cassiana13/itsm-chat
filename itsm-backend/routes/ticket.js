import express from "express";
import { TicketService } from "../services/ticketService.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { category, title, description } = req.body;
  if (!category || !title || !description) {
    return res.status(400).json({ success: false, error: "Incomplete data" });
  }

  try {
    const newTicket = await TicketService.criarTicket(req.body);
    res.status(201).json({ success: true, ticket: newTicket });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const tickets = await TicketService.listarTickets();
    res.json({ success: true, tickets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const ticket = await TicketService.obterTicket(req.params.id);
    if (!ticket)
      return res.status(404).json({ success: false, error: "Not found" });
    res.json({ success: true, ticket });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updatedTicket = await TicketService.atualizarTicket(
      req.params.id,
      req.body,
    );
    if (!updatedTicket)
      return res.status(404).json({ success: false, error: "Not found" });
    res.json({ success: true, ticket: updatedTicket });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
