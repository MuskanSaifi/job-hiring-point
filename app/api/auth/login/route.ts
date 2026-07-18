import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { issueAuthResponse } from "@/lib/auth-response";
import { canUseEmailPasswordLogin } from "@/services/admin-quick-create.service";

/** Email/password login — admin accounts only (web /login/admin). */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body as {
      email?: string;
      password?: string;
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

    if (role !== "admin" && !canUseEmailPasswordLogin(user)) {
      return jsonError(
        "This account uses mobile OTP sign-in. Please use your phone number on the login page.",
        403
      );
    }

    return issueAuthResponse(user);
  } catch (e) {
    console.error(e);
    return jsonError("Server error", 500);
  }
}
