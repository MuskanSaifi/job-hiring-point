import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { JobAlert } from "@/models/JobAlert";

type Props = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Props) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonError("Invalid alert", 400);

  const body = await req.json();
  await connectDB();

  const alert = await JobAlert.findOne({ _id: id, userId: session.sub });
  if (!alert) return jsonError("Alert not found", 404);

  if (typeof body.isActive === "boolean") alert.isActive = body.isActive;
  if (body.name) alert.name = String(body.name).trim();
  if (body.keywords !== undefined) alert.keywords = String(body.keywords).trim();
  if (body.location !== undefined) alert.location = String(body.location).trim();
  if (body.categorySlug !== undefined) alert.categorySlug = String(body.categorySlug).trim();
  if (body.salaryMin !== undefined) {
    alert.salaryMin = body.salaryMin ? Number(body.salaryMin) : null;
  }

  await alert.save();
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Props) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonError("Invalid alert", 400);

  await connectDB();
  const result = await JobAlert.deleteOne({ _id: id, userId: session.sub });
  if (result.deletedCount === 0) return jsonError("Alert not found", 404);
  return Response.json({ ok: true });
}
