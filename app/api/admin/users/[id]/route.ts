import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { User } from "@/models/User";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["admin"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id) || id === session.sub) {
    return jsonError("Invalid request", 400);
  }

  const body = await req.json();
  const { isActive } = body as { isActive?: boolean };

  if (typeof isActive !== "boolean") {
    return jsonError("isActive boolean required");
  }

  await connectDB();
  const user = await User.findByIdAndUpdate(
    id,
    { $set: { isActive } },
    { new: true }
  )
    .select("-passwordHash")
    .lean();

  if (!user) {
    return jsonError("Not found", 404);
  }

  return jsonOk({ user });
}
