import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { jsonError, jsonOk } from "@/lib/api-helpers";

const TOKEN_TTL_MS = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();

    if (!email) {
      return jsonError("Email is required");
    }

    await connectDB();
    const user = await User.findOne({ email, isActive: true });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = await bcrypt.hash(rawToken, 10);
      const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

      await PasswordResetToken.deleteMany({ email });
      await PasswordResetToken.create({ email, tokenHash, expiresAt });

      const origin =
        process.env.NEXT_PUBLIC_APP_URL ||
        process.env.RENDER_EXTERNAL_URL ||
        new URL(req.url).origin;
      const resetUrl = `${origin}/reset-password?token=${rawToken}&email=${encodeURIComponent(email)}`;

      if (process.env.NODE_ENV === "development") {
        return jsonOk({
          message: "If an account exists, a reset link has been generated.",
          resetUrl,
        });
      }

      console.info(`[password-reset] reset link for ${email}: ${resetUrl}`);
    }

    return jsonOk({
      message: "If an account exists with this email, you will receive reset instructions.",
    });
  } catch {
    return jsonError("Could not process request", 500);
  }
}
