import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { roleLabel } from "@/lib/auth-redirect";
import { toPublicUser } from "@/lib/user-public";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, expectedRole } = body as {
      email?: string;
      password?: string;
      expectedRole?: string;
    };

    if (!email || !password) {
      return jsonError("Email and password are required");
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

    if (expectedRole) {
      const expected = normalizeRole(expectedRole);
      if (expected && expected !== "admin" && role !== expected) {
        return NextResponse.json(
          {
            error: `This email is registered as a ${roleLabel(role)}. Please select "${roleLabel(role)}" above.`,
            actualRole: role,
          },
          { status: 403 }
        );
      }
    }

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
