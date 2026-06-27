import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { User } from "@/models/User";

export async function POST(req: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");

  if (!currentPassword || newPassword.length < 8) {
    return jsonError("Current password required; new password min 8 characters");
  }

  await connectDB();
  const user = await User.findById(session.sub);
  if (!user) {
    return jsonError("User not found", 404);
  }

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) {
    return jsonError("Current password is incorrect", 401);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  return jsonOk({ message: "Password updated" });
}
