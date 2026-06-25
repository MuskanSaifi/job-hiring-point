import { Notification } from "@/models/Notification";
import type { NotificationType } from "@/types";

export async function createNotification(input: {
  userId: string;
  message: string;
  type: NotificationType;
  meta?: Record<string, unknown>;
}) {
  return Notification.create({
    userId: input.userId,
    message: input.message,
    type: input.type,
    isRead: false,
    meta: input.meta ?? {},
  });
}

export async function countUnreadNotifications(userId: string) {
  return Notification.countDocuments({ userId, isRead: false });
}
