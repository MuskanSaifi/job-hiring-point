import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { countUnreadChatMessages } from "@/services/chat-threads.service";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker", "recruiter"]);
  if (error) return error;

  await connectDB();
  const unread = await countUnreadChatMessages(session.sub);
  return jsonOk({ unread });
}
