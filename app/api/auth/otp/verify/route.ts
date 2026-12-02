import { connectDB } from "@/lib/db";
import { issueAuthResponse } from "@/lib/auth-response";
import { completeRegistration } from "@/lib/complete-registration";
import { verifyOtpCode } from "@/lib/otp-sms";
import { parseContactInput } from "@/lib/contact";
import { normalizeEmail, normalizePhone } from "@/lib/phone";
import { jsonError } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { parseJsonBody, otpVerifySchema } from "@/lib/validation/request";
import { duplicateKeyResponse } from "@/lib/auth-uniqueness";
import { OtpSession } from "@/models/OtpSession";
import { User } from "@/models/User";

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
      const email = normalizeEmail(session.email ?? "");
      if (!email) return jsonError("Registration session invalid. Start again.", 400);

      const created = await completeRegistration({
        email,
        phone: session.phone,
        name: session.name,
        role: session.role ?? "",
        companyWebsite: session.companyWebsite,
      });
      if ("error" in created) {
        await OtpSession.deleteMany({ identifier: sessionKey, purpose });
        return created.error;
      }

      await OtpSession.deleteMany({
        purpose: "register",
        $or: [{ identifier: sessionKey }, { email }],
      });
      return issueAuthResponse(created.user);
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
