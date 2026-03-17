import express from "express";
import { SSEService } from "../services/sseService.js";

const router = express.Router();

// =================== ROTA PARA EVENTOS EM TEMPO REAL ===================
router.get("/", (req, res) => {
  SSEService.addClient(req, res);
});

export default router;
