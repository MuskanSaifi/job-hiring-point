import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      token?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase();
    const token = body.token?.trim();
    const password = body.password;

    if (!email || !token || !password) {
      return jsonError("Missing fields");
    }

    if (password.length < 8) {
      return jsonError("Password must be at least 8 characters");
    }

    await connectDB();
    const record = await PasswordResetToken.findOne({ email }).sort({ createdAt: -1 });

    if (!record || record.expiresAt < new Date()) {
      return jsonError("Invalid or expired reset link", 400);
    }

    const valid = await bcrypt.compare(token, record.tokenHash);
    if (!valid) {
      return jsonError("Invalid or expired reset link", 400);
    }

    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      return jsonError("Account not found", 404);
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();
    await PasswordResetToken.deleteMany({ email });

    return jsonOk({ message: "Password updated. You can sign in now." });
  } catch {
    return jsonError("Could not reset password", 500);
  }
}
