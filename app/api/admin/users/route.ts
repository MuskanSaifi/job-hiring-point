import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const { session, error } = await requireAuth(["admin"]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");
  const q = searchParams.get("q")?.trim();

  await connectDB();
  const filter: Record<string, unknown> = {};
  if (role && ["job_seeker", "recruiter", "admin"].includes(role)) {
    filter.role = role;
  }
  if (q) {
    filter.$or = [
      { name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
      { email: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
    ];
  }

  const users = await User.find(filter)
    .select("-passwordHash")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return jsonOk({ users });
}
