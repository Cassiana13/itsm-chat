import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const SLACK_WEBHOOK = process.env.SLACK_WEBHOOK;

export const SlackService = {
  enviarSlack: async (alert, ticketNumber) => {
    if (!SLACK_WEBHOOK) {
      console.warn("⚠️ SLACK_WEBHOOK not configured.");
      return;
    }

    const payload = {
      text: `*Alerta Zabbix*\nHost: ${alert.host}\nTrigger: ${alert.trigger}\nStatus: ${alert.status}\nSeverity: ${alert.severity}\nTicket: ${ticketNumber}`,
    };

    try {
      await axios.post(SLACK_WEBHOOK, payload);
      console.log("✅ Alert sent to Slack.");
    } catch (err) {
      console.error("❌ Error sending to Slack:", err.message);
    }
  },
};
