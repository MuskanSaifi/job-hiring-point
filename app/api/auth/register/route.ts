import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import type { UserRole } from "@/types";
import { toPublicUser } from "@/lib/user-public";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name, role } = body as {
      email?: string;
      password?: string;
      name?: string;
      role?: UserRole;
    };

    if (!email || !password || !name || !role) {
      return jsonError("Missing fields");
    }

    if (role === "admin") {
      return jsonError("Invalid role");
    }

    if (role !== "job_seeker" && role !== "employer") {
      return jsonError("Invalid role");
    }

    await connectDB();
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return jsonError("Email already registered", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash,
      name,
      role,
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
