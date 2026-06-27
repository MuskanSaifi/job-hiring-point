import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { countUnreadNotifications } from "@/services/notifications.service";

export async function GET() {
  const { session, error } = await requireAuth([
    "job_seeker",
    "recruiter",
    "admin",
  ]);
  if (error) return error;

  await connectDB();
  const unread = await countUnreadNotifications(session.sub);
  return jsonOk({ unread });
}
