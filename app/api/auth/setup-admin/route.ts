import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import type { UserRole } from "@/types";
import { toPublicUser } from "@/lib/user-public";

/** Bootstrap first admin using ADMIN_SETUP_SECRET in env (remove secret after use). */
export async function POST(req: Request) {
  try {
    const secret = process.env.ADMIN_SETUP_SECRET;
    if (!secret) {
      return jsonError("Admin setup is disabled", 403);
    }

    const body = await req.json();
    const { email, password, name, setupSecret } = body as {
      email?: string;
      password?: string;
      name?: string;
      setupSecret?: string;
    };

    if (setupSecret !== secret) {
      return jsonError("Invalid setup secret", 403);
    }

    if (!email || !password || !name) {
      return jsonError("Missing fields");
    }

    await connectDB();
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      return jsonError("An admin account already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: String(email).toLowerCase(),
      passwordHash,
      name,
      role: "admin" as const,
    });

    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role as UserRole,
    });

    const res = jsonOk({
      user: toPublicUser(user),
    });
    res.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (e) {
    console.error(e);
    return jsonError("Server error", 500);
  }
}
