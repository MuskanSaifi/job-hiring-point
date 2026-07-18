import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { ChatMessage } from "@/models/ChatMessage";
import mongoose from "mongoose";
import {
  assertChatThreadAccess,
  chatThreadRoomId,
} from "@/services/chat-access.service";
import { parseJsonBody, chatPostBodySchema } from "@/lib/validation/request";
import { getSocketServer } from "@/lib/socket-registry";
import { jsonList, buildPaginationMeta } from "@/lib/api-response";
import { paginationQuerySchema } from "@/lib/validation/request";
import { User } from "@/models/User";
import { Job } from "@/models/Job";
import { createNotification } from "@/services/notifications.service";

export async function GET(req: Request) {
  const { session, error } = await requireAuth([
    "job_seeker",
    "recruiter",
    "admin",
  ]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get("jobId");
  const peerUserId = searchParams.get("peerUserId");

  if (!jobId || !mongoose.isValidObjectId(jobId)) {
    return jsonError("jobId required");
  }

  const pageParsed = paginationQuerySchema.safeParse({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });
  if (!pageParsed.success) {
    return jsonError("Invalid pagination", 400);
  }
  const { page, limit } = pageParsed.data;
  const skip = (page - 1) * limit;

  await connectDB();

  if (session.role === "admin") {
    if (!peerUserId) {
      const filter = { jobId };
      const [messages, total] = await Promise.all([
        ChatMessage.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        ChatMessage.countDocuments(filter),
      ]);
      const chronological = messages.reverse();
      return jsonList(
        { messages: chronological, total, page, limit },
        { pagination: buildPaginationMeta(page, limit, total) }
      );
    }
    if (mongoose.isValidObjectId(peerUserId)) {
      const threadFilter = {
        jobId,
        $or: [{ fromUserId: peerUserId }, { toUserId: peerUserId }],
      };
      const [messages, total] = await Promise.all([
        ChatMessage.find(threadFilter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        ChatMessage.countDocuments(threadFilter),
      ]);
      const chronological = messages.reverse();
      return jsonList(
        { messages: chronological, total, page, limit },
        { pagination: buildPaginationMeta(page, limit, total) }
      );
    }
  }

  if (!peerUserId || !mongoose.isValidObjectId(peerUserId)) {
    return jsonError("peerUserId required for thread view", 400);
  }

  const access = await assertChatThreadAccess({
    jobId,
    userId: session.sub,
    role: session.role,
    peerUserId,
  });
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }

  const threadFilter = {
    jobId,
    $or: [
      { fromUserId: session.sub, toUserId: peerUserId },
      { fromUserId: peerUserId, toUserId: session.sub },
    ],
  };

  const [messages, total] = await Promise.all([
    ChatMessage.find(threadFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ChatMessage.countDocuments(threadFilter),
  ]);

  const chronological = messages.reverse();
  return jsonList(
    { messages: chronological, total, page, limit },
    { pagination: buildPaginationMeta(page, limit, total) }
  );
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["job_seeker", "recruiter"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, chatPostBodySchema);
  if (!parsed.ok) return parsed.response;

  const { jobId, toUserId, body: text } = parsed.data;

  await connectDB();
  const access = await assertChatThreadAccess({
    jobId,
    userId: session.sub,
    role: session.role,
    peerUserId: toUserId,
  });
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }

  const msg = await ChatMessage.create({
    jobId,
    fromUserId: session.sub,
    toUserId,
    body: text,
  });

  const plain = msg.toObject();
  const io = getSocketServer();
  if (io) {
    const room = chatThreadRoomId(jobId, session.sub, toUserId);
    io.to(room).emit("chat:message", { message: plain });
  }

  const [sender, job] = await Promise.all([
    User.findById(session.sub).select("name").lean(),
    Job.findById(jobId).select("title").lean(),
  ]);
  const preview =
    text.length > 80 ? `${text.slice(0, 77)}…` : text;
  void createNotification({
    userId: toUserId,
    message: `${sender?.name ?? "Someone"}: ${preview}`,
    type: "chat_message",
    meta: {
      jobId,
      peerUserId: session.sub,
      fromUserId: session.sub,
      jobTitle: job?.title,
    },
  }).catch(() => {});

  return jsonOk({ message: plain });
}
