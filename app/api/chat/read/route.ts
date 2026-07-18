import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { assertChatThreadAccess } from "@/services/chat-access.service";
import { markChatThreadRead } from "@/services/chat-threads.service";
import { parseJsonBody, chatMarkReadSchema } from "@/lib/validation/request";

export async function PATCH(req: Request) {
  const { session, error } = await requireAuth(["job_seeker", "recruiter"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, chatMarkReadSchema);
  if (!parsed.ok) return parsed.response;

  const { jobId, peerUserId } = parsed.data;

  await connectDB();

  const access = await assertChatThreadAccess({
    jobId,
    userId: session.sub,
    role: session.role,
    peerUserId,
  });
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }

  const marked = await markChatThreadRead({
    userId: session.sub,
    role: session.role,
    jobId,
    peerUserId,
  });

  return jsonOk({ marked });
}
