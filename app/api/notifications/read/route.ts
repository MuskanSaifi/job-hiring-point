import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { Notification } from "@/models/Notification";
import {
  parseJsonBody,
  notificationsMarkReadSchema,
} from "@/lib/validation/request";

export async function POST(req: Request) {
  const { session, error } = await requireAuth([
    "job_seeker",
    "recruiter",
    "admin",
  ]);
  if (error) return error;

  const parsed = await parseJsonBody(req, notificationsMarkReadSchema);
  if (!parsed.ok) return parsed.response;

  await connectDB();
  const filter: Record<string, unknown> = { userId: session.sub };

  if (parsed.data.markAll) {
    await Notification.updateMany(filter, { $set: { isRead: true } });
    return jsonOk({ ok: true, updated: "all" });
  }

  const ids = parsed.data.ids!;
  const res = await Notification.updateMany(
    { ...filter, _id: { $in: ids } },
    { $set: { isRead: true } }
  );

  return jsonOk({ ok: true, modifiedCount: res.modifiedCount });
}
