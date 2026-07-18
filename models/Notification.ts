import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";
import type { NotificationType } from "@/types";

const notificationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    type: {
      type: String,
      enum: [
        "application_received",
        "application_status",
        "chat_message",
        "payment",
        "system",
      ] satisfies NotificationType[],
      required: true,
    },
    isRead: { type: Boolean, default: false },
    /** Optional deep links / analytics */
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });

export type NotificationDocument = InferSchemaType<
  typeof notificationSchema
> & { _id: mongoose.Types.ObjectId };

export const Notification =
  models.Notification || model("Notification", notificationSchema);
