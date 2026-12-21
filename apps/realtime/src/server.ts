import { createServer } from "node:http";
import { Server } from "socket.io";

const port = Number(process.env.REALTIME_PORT ?? process.env.PORT ?? 4001);
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";

const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "realtime" }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const io = new Server(httpServer, {
  cors: { origin: webOrigin, credentials: true },
});

io.on("connection", socket => {
  socket.on("room:join", (roomId: string) => {
    if (typeof roomId === "string" && roomId.length > 0 && roomId.length <= 100) {
      void socket.join(roomId);
    }
  });

  socket.on("message:send", (payload: { roomId?: string; text?: string }) => {
    if (!payload?.roomId || typeof payload.text !== "string") return;
    io.to(payload.roomId).emit("message:new", {
      roomId: payload.roomId,
      text: payload.text.slice(0, 2000),
      createdAt: new Date().toISOString(),
    });
  });
});

const shutdown = () => {
  io.close(() => httpServer.close(() => process.exit(0)));
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`realtime listening on :${port}`);
});
