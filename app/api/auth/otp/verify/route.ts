import bcrypt from "bcryptjs";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { issueAuthResponse } from "@/lib/auth-response";
import { verifyOtpCode } from "@/lib/otp-sms";
import { normalizePhone, phonePlaceholderEmail } from "@/lib/phone";
import { jsonError } from "@/lib/api-helpers";
import { roleLabel } from "@/lib/auth-redirect";
import { normalizeRole } from "@/lib/roles";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { OtpSession } from "@/models/OtpSession";
import { User } from "@/models/User";

const MAX_ATTEMPTS = 5;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { phone: rawPhone, otp, purpose, expectedRole } = body as {
      phone?: string;
      otp?: string;
      purpose?: "register" | "login";
      expectedRole?: string;
    };

    const phone = rawPhone ? normalizePhone(rawPhone) : null;
    if (!phone) return jsonError("Enter a valid mobile number");
    if (!otp?.trim() || otp.trim().length !== 6) return jsonError("Enter the 6-digit OTP");
    if (purpose !== "register" && purpose !== "login") return jsonError("Invalid request");

    await connectDB();

    const session = await OtpSession.findOne({
      phone,
      purpose,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!session) {
      return jsonError("OTP expired or not found. Request a new one.");
    }

    if (session.attempts >= MAX_ATTEMPTS) {
      return jsonError("Too many wrong attempts. Request a new OTP.", 429);
    }

    const valid = await verifyOtpCode(phone, otp, session.codeHash);
    if (!valid) {
      session.attempts += 1;
      await session.save();
      return jsonError("Invalid OTP. Please try again.", 401);
    }

    if (purpose === "register") {
      const role = normalizeRole(session.role ?? "");
      if (!role || role === "admin" || (role !== "job_seeker" && role !== "recruiter")) {
        return jsonError("Invalid account type");
      }

      const existing = await User.findOne({ phone });
      if (existing) {
        return jsonError("This mobile number is already registered.", 409);
      }

      const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
      const user = await User.create({
        email: phonePlaceholderEmail(phone),
        phone,
        phoneVerified: true,
        passwordHash,
        name: session.name?.trim() || "User",
        role,
      });

      if (role === "job_seeker") {
        await JobSeekerProfile.create({ userId: user._id, phone });
      }

      await OtpSession.deleteMany({ phone, purpose });
      return issueAuthResponse(user);
    }

    const user = await User.findOne({ phone });
    if (!user || !user.isActive) {
      return jsonError("Account not found", 404);
    }

    const role = normalizeRole(String(user.role)) ?? "job_seeker";
    if (expectedRole) {
      const expected = normalizeRole(expectedRole);
      if (expected && expected !== "admin" && role !== expected) {
        return NextResponse.json(
          {
            error: `This number is registered as a ${roleLabel(role)}. Please select "${roleLabel(role)}" above.`,
            actualRole: role,
          },
          { status: 403 }
        );
      }
    }

    await OtpSession.deleteMany({ phone, purpose });
    return issueAuthResponse(user);
  } catch (e) {
    console.error(e);
    return jsonError("Server error", 500);
  }
}
