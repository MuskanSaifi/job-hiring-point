import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { SavedJob } from "@/models/SavedJob";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const saved = await SavedJob.find({ userId: session.sub })
    .select("jobId")
    .lean();

  return jsonOk({
    jobIds: saved.map((s) => String(s.jobId)),
  });
}
