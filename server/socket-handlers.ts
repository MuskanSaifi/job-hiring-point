import type { Server, Socket } from "socket.io";
import { connectDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { ChatMessage } from "@/models/ChatMessage";
import { User } from "@/models/User";
import { Job } from "@/models/Job";
import {
  assertChatThreadAccess,
  chatThreadRoomId,
} from "@/services/chat-access.service";
import { createNotification } from "@/services/notifications.service";
import type { UserRole } from "@/types";
import { registerSocketServer } from "@/lib/socket-registry";

function parseCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  const parts = header.split(";");
  for (const p of parts) {
    const [k, ...rest] = p.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("=").trim()) || null;
  }
  return null;
}

type SocketData = {
  userId: string;
  role: UserRole;
};

function registerConnection(io: Server, socket: Socket) {
  const data = socket.data as unknown as SocketData;

  socket.on(
    "chat:join",
    async (payload: { jobId?: string; peerUserId?: string }, ack?: (e: unknown) => void) => {
      try {
        const jobId = payload?.jobId;
        const peerUserId = payload?.peerUserId;
        if (!jobId || !peerUserId) {
          ack?.({ error: "jobId and peerUserId required" });
          return;
        }
        await connectDB();
        const access = await assertChatThreadAccess({
          jobId,
          userId: data.userId,
          role: data.role,
          peerUserId,
        });
        if (!access.ok) {
          ack?.({ error: access.message });
          return;
        }
        const room = chatThreadRoomId(jobId, data.userId, peerUserId);
        await socket.join(room);
        ack?.({ ok: true, room });
      } catch (e) {
        console.error(e);
        ack?.({ error: "Server error" });
      }
    }
  );

  socket.on(
    "chat:message",
    async (
      payload: { jobId?: string; peerUserId?: string; body?: string },
      ack?: (e: unknown) => void
    ) => {
      try {
        const jobId = payload?.jobId;
        const peerUserId = payload?.peerUserId;
        const body = payload?.body?.trim();
        if (!jobId || !peerUserId || !body) {
          ack?.({ error: "jobId, peerUserId, and body required" });
          return;
        }
        if (body.length > 8000) {
          ack?.({ error: "Message too long" });
          return;
        }
        await connectDB();
        const access = await assertChatThreadAccess({
          jobId,
          userId: data.userId,
          role: data.role,
          peerUserId,
        });
        if (!access.ok) {
          ack?.({ error: access.message });
          return;
        }
        const msg = await ChatMessage.create({
          jobId,
          fromUserId: data.userId,
          toUserId: peerUserId,
          body,
        });
        const room = chatThreadRoomId(jobId, data.userId, peerUserId);
        const plain = msg.toObject();
        io.to(room).emit("chat:message", { message: plain });

        const [sender, job] = await Promise.all([
          User.findById(data.userId).select("name").lean(),
          Job.findById(jobId).select("title").lean(),
        ]);
        const preview = body.length > 80 ? `${body.slice(0, 77)}…` : body;
        void createNotification({
          userId: peerUserId,
          message: `${sender?.name ?? "Someone"}: ${preview}`,
          type: "chat_message",
          meta: {
            jobId,
            peerUserId: data.userId,
            fromUserId: data.userId,
            jobTitle: job?.title,
          },
        }).catch(() => {});

        ack?.({ ok: true, message: plain });
      } catch (e) {
        console.error(e);
        ack?.({ error: "Server error" });
      }
    }
  );

  socket.on("chat:typing", (payload: { jobId?: string; peerUserId?: string; typing?: boolean }) => {
    const jobId = payload?.jobId;
    const peerUserId = payload?.peerUserId;
    if (!jobId || !peerUserId) return;
    const room = chatThreadRoomId(jobId, data.userId, peerUserId);
    socket.to(room).emit("chat:typing", {
      jobId,
      fromUserId: data.userId,
      typing: !!payload?.typing,
    });
  });
}

export function attachSocketIO(io: Server) {
  registerSocketServer(io);

  io.use((socket, next) => {
    const headerToken = socket.handshake.auth?.token;
    const cookieToken = parseCookie(
      socket.handshake.headers.cookie,
      AUTH_COOKIE
    );
    const token =
      typeof headerToken === "string" && headerToken
        ? headerToken
        : cookieToken;
    if (!token) {
      next(new Error("Unauthorized"));
      return;
    }
    const payload = verifyToken(token);
    if (!payload?.sub || !payload.role) {
      next(new Error("Unauthorized"));
      return;
    }
    (socket.data as unknown as SocketData).userId = payload.sub;
    (socket.data as unknown as SocketData).role = payload.role;
    next();
  });

  io.on("connection", (socket) => {
    registerConnection(io, socket);
  });
}