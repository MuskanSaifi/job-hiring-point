import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import type { UserRole } from "@/types";
import { toPublicUser } from "@/lib/user-public";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return jsonError("Missing credentials");
    }

    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user || !user.isActive) {
      return jsonError("Invalid email or password", 401);
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return jsonError("Invalid email or password", 401);
    }

    const role = normalizeRole(String(user.role)) ?? "job_seeker";

    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role,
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
