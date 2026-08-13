import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { issueAuthResponse } from "@/lib/auth-response";
import { verifyOtpCode } from "@/lib/otp-sms";
import { parseContactInput } from "@/lib/contact";
import { normalizeEmail, normalizePhone } from "@/lib/phone";
import { jsonError } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { parseJsonBody, otpVerifySchema } from "@/lib/validation/request";
import {
  conflictResponse,
  duplicateKeyResponse,
  findAuthConflict,
} from "@/lib/auth-uniqueness";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { OtpSession } from "@/models/OtpSession";
import { User } from "@/models/User";
import { Company } from "@/models/Company";

const MAX_ATTEMPTS = 5;

function resolveSessionIdentifier(raw: string) {
  const trimmed = raw.trim();
  const contact = parseContactInput(trimmed);
  if (contact) {
    return contact.kind === "phone" ? contact.phone : contact.email;
  }
  const phone = normalizePhone(trimmed);
  if (phone) return phone;
  const email = normalizeEmail(trimmed);
  if (email) return email;
  return trimmed.length > 0 ? trimmed : null;
}

export async function POST(req: Request) {
  try {
    const parsed = await parseJsonBody(req, otpVerifySchema);
    if (!parsed.ok) return parsed.response;

    const { otp, purpose, expectedRole } = parsed.data;
    const sessionKey = resolveSessionIdentifier(parsed.data.identifier);
    if (!sessionKey) {
      return jsonError("Enter a valid email address or mobile number");
    }

    await connectDB();

    const session = await OtpSession.findOne({
      identifier: sessionKey,
      purpose,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!session) {
      const otherPurpose = await OtpSession.findOne({
        identifier: sessionKey,
        expiresAt: { $gt: new Date() },
      }).sort({ createdAt: -1 });

      if (otherPurpose) {
        return jsonError(
          otherPurpose.purpose === "register"
            ? "This OTP was sent for registration. Open the register page and try again."
            : "This OTP was sent for sign-in. Open the login page and try again.",
          400
        );
      }

      return jsonError("OTP expired or not found. Request a new one.", 400);
    }

    if (session.attempts >= MAX_ATTEMPTS) {
      return jsonError("Too many wrong attempts. Request a new OTP.", 429);
    }

    if (!session.codeHash && !session.providerSessionId) {
      return jsonError("Invalid verification session. Request a new OTP.", 400);
    }

    const valid = await verifyOtpCode(
      session.phone ?? null,
      session.email ?? null,
      otp,
      session.codeHash,
      session.providerSessionId
    );
    if (!valid) {
      session.attempts += 1;
      await session.save();
      return jsonError("Invalid OTP. Please try again.", 400);
    }

    if (purpose === "register") {
      const role = normalizeRole(session.role ?? "");
      if (!role || role === "admin" || (role !== "job_seeker" && role !== "recruiter")) {
        return jsonError("Invalid account type");
      }

      const email = normalizeEmail(session.email ?? "");
      if (!email) return jsonError("Registration session invalid. Start again.", 400);

      const phone = session.phone ? normalizePhone(session.phone) ?? undefined : undefined;

      const conflict = await findAuthConflict({ email, phone });
      if (conflict) {
        await OtpSession.deleteMany({ identifier: sessionKey, purpose });
        return conflictResponse(conflict);
      }

      try {
        const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
        const user = await User.create({
          email,
          phone,
          phoneVerified: !!phone,
          passwordHash,
          name: session.name?.trim() || "User",
          role,
        });

        if (role === "job_seeker") {
          await JobSeekerProfile.create({
            userId: user._id,
            phone,
            skills: [],
            education: [],
          });
        }

        if (role === "recruiter") {
          await Company.create({
            ownerId: user._id,
            name: `${user.name}'s Company`,
            website: session.companyWebsite ?? undefined,
          });
        }

        await OtpSession.deleteMany({
          purpose: "register",
          $or: [{ identifier: sessionKey }, { email }],
        });
        return issueAuthResponse(user);
      } catch (createErr) {
        const dup = duplicateKeyResponse(createErr);
        if (dup) return dup;
        throw createErr;
      }
    }

    const user = session.phone
      ? await User.findOne({ phone: session.phone })
      : await User.findOne({ email: session.email });

    if (!user) {
      return jsonError("Account not found. Please register first.", 404);
    }
    if (!user.isActive) {
      return jsonError(
        "This account has been deactivated. Please contact support.",
        403
      );
    }

    const role = normalizeRole(String(user.role)) ?? "job_seeker";
    const expected = expectedRole ? normalizeRole(expectedRole) : undefined;
    const roleCorrected =
      !!expected && expected !== "admin" && role !== expected;

    await OtpSession.deleteMany({ identifier: sessionKey, purpose });
    return issueAuthResponse(user, roleCorrected ? { roleCorrected: true } : undefined);
  } catch (e) {
    console.error(e);
    const dup = duplicateKeyResponse(e);
    if (dup) return dup;
    return jsonError("Server error", 500);
  }
}
