import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { toPublicUser } from "@/lib/user-public";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name, role: rawRole } = body as {
      email?: string;
      password?: string;
      name?: string;
      role?: string;
    };

    if (!email?.trim() || !password || !name?.trim() || !rawRole) {
      return jsonError("Please fill all required fields");
    }

    if (password.length < 8) {
      return jsonError("Password must be at least 8 characters");
    }

    const role = normalizeRole(rawRole);

    if (!role || role === "admin") {
      return jsonError("Invalid account type");
    }

    if (role !== "job_seeker" && role !== "recruiter") {
      return jsonError("Invalid account type");
    }

    await connectDB();
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return jsonError("This email is already registered. Try signing in instead.", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      name: name.trim(),
      role,
    });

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
