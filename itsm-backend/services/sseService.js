let clients = [];

export const SSEService = {
  addClient: (req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "http://localhost:3000",
      "Access-Control-Allow-Credentials": "true",
    });

    const heartbeat = setInterval(() => {
      res.write(": heartbeat\n\n");
    }, 30000);

    const clientId = Date.now();
    clients.push({ id: clientId, res });

    console.log(`✅ Client connected: ${clientId}`);

    req.on("close", () => {
      clearInterval(heartbeat);
      clients = clients.filter((client) => client.id !== clientId);
      console.log(`❌ Client disconnected: ${clientId}`);
    });
  },

  notifyNewTicket: (ticket) => {
    clients.forEach((client) => {
      client.res.write(
        `data: ${JSON.stringify({ type: "NEW_TICKET", ticket })}\n\n`,
      );
    });
    console.log(
      `📢 Notified ${clients.length} clients about ticket ${ticket.ticketNumber}`,
    );
  },
};
