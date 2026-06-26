import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { JobAlert } from "@/models/JobAlert";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const alerts = await JobAlert.find({ userId: session.sub })
    .sort({ createdAt: -1 })
    .lean();

  return Response.json({
    alerts: alerts.map((a) => ({
      _id: String(a._id),
      name: a.name,
      keywords: a.keywords || "",
      location: a.location || "",
      categorySlug: a.categorySlug || "",
      salaryMin: a.salaryMin ?? null,
      isActive: !!a.isActive,
      createdAt: a.createdAt,
    })),
  });
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return jsonError("Alert name is required", 400);

  await connectDB();
  const alert = await JobAlert.create({
    userId: session.sub,
    name,
    keywords: String(body.keywords || "").trim(),
    location: String(body.location || "").trim(),
    categorySlug: String(body.categorySlug || "").trim(),
    salaryMin: body.salaryMin ? Number(body.salaryMin) : null,
    isActive: true,
  });

  return Response.json({
    alert: {
      _id: String(alert._id),
      name: alert.name,
      keywords: alert.keywords,
      location: alert.location,
      categorySlug: alert.categorySlug,
      salaryMin: alert.salaryMin,
      isActive: alert.isActive,
    },
  });
}
