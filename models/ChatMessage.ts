import { Schema, models, model } from "mongoose";

/** Optional recruiter–seeker chat; works with REST polling or external Socket.io server. */
const chatMessageSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    fromUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    toUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    readAt: { type: Date },
  },
  { timestamps: true }
);

chatMessageSchema.index({ jobId: 1, createdAt: -1 });
chatMessageSchema.index({ jobId: 1, fromUserId: 1, toUserId: 1, createdAt: 1 });
chatMessageSchema.index({ toUserId: 1, readAt: 1 });

export const ChatMessage =
  models.ChatMessage || model("ChatMessage", chatMessageSchema);
