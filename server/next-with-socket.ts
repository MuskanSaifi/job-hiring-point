/**
 * Runs Next.js and Socket.io on the same HTTP port so httpOnly auth cookies
 * are sent on the Socket.io handshake (same origin).
 *
 * Usage: `npm run dev` / `npm run start` (see package.json).
 */
import { createServer } from "node:http";
import { parse } from "node:url";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { attachSocketIO } from "./socket-handlers";

const dev = process.env.NODE_ENV !== "production";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);

const app = next({ dev });
const handle = app.getRequestHandler();

void app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url ?? "", true);
    void handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    path: "/socket.io",
    cors: { origin: false },
    transports: ["websocket", "polling"],
  });
  attachSocketIO(io);

  httpServer.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\nPort ${port} is in use. Stop the other dev server (Ctrl+C) or run npm run dev again — predev clears the port automatically.\n`
      );
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port} (Next + Socket.io)`);
  });
});
