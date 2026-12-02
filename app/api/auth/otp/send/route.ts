import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { issueAuthResponse } from "@/lib/auth-response";
import { completeRegistration } from "@/lib/complete-registration";
import { parseContactInput } from "@/lib/contact";
import { parseJsonBody, otpSendSchema } from "@/lib/validation/request";
import { dispatchOtp, otpTtlMs } from "@/lib/otp-sms";
import { normalizeEmail, normalizePhone } from "@/lib/phone";
import { getPhoneRequiredOnRegister, getWebsiteRequiredOnRecruiterRegister } from "@/services/registration-bypass.service";
import { conflictResponse, findAuthConflict } from "@/lib/auth-uniqueness";
import { OtpSession } from "@/models/OtpSession";
import { User } from "@/models/User";
import { normalizeWebsite } from "@/lib/website";

const MAX_SENDS_PER_WINDOW = 5;
const SEND_WINDOW_MS = 15 * 60 * 1000;

function maskPhone(phone: string) {
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5, 7)}***${phone.slice(-2)}`;
}

export async function POST(req: Request) {
  try {
    const parsed = await parseJsonBody(req, otpSendSchema);
    if (!parsed.ok) return parsed.response;

    await connectDB();

    if (parsed.data.purpose === "register") {
      const { name, role } = parsed.data;
      if (parsed.data.acceptedTerms !== true) {
        return jsonError("You must accept the Terms and Privacy Policy to register");
      }
      const email = normalizeEmail(parsed.data.email);
      if (!email) return jsonError("Enter a valid email address");

      const phoneRequired = await getPhoneRequiredOnRegister();
      const phone = parsed.data.phone?.trim()
        ? normalizePhone(parsed.data.phone)
        : null;

      if (phoneRequired && !phone) {
        return jsonError("Mobile number is required for registration");
      }
      if (parsed.data.phone?.trim() && !phone) {
        return jsonError("Enter a valid 10-digit Indian mobile number");
      }

      let companyWebsite: string | undefined;
      if (role === "recruiter") {
        const websiteRequired = await getWebsiteRequiredOnRecruiterRegister();
        const rawWebsite = parsed.data.companyWebsite?.trim() ?? "";
        if (websiteRequired && !rawWebsite) {
          return jsonError("Company website is required for recruiter registration");
        }
        if (rawWebsite) {
          const normalized = normalizeWebsite(rawWebsite);
          if (!normalized) {
            return jsonError("Enter a valid company website (e.g. https://company.com)");
          }
          companyWebsite = normalized;
        }
      }

      const conflict = await findAuthConflict({ email, phone });
      if (conflict) return conflictResponse(conflict);

      const rateKey = phone ?? email;
      const recentCount = await OtpSession.countDocuments({
        identifier: rateKey,
        createdAt: { $gte: new Date(Date.now() - SEND_WINDOW_MS) },
      });
      if (recentCount >= MAX_SENDS_PER_WINDOW) {
        return jsonError("Too many OTP requests. Please wait 15 minutes.", 429);
      }

      if (!phone) {
        const created = await completeRegistration({
          email,
          name,
          role,
          companyWebsite,
        });
        if ("error" in created) return created.error;
        return issueAuthResponse(created.user, { registeredWithoutOtp: true });
      }

      const dispatched = await dispatchOtp(phone);
      const codeHash = dispatched.codeHash;
      const providerSessionId = dispatched.providerSessionId;
      const identifier = phone;
      const identifierType = "phone" as const;
      const channel = "sms" as const;
      const masked = maskPhone(phone);

      await OtpSession.deleteMany({
        purpose: "register",
        $or: [{ identifier }, { email }],
      });
      await OtpSession.create({
        identifier,
        identifierType,
        email,
        phone: phone ?? undefined,
        codeHash,
        providerSessionId,
        purpose: "register",
        name,
        role,
        companyWebsite,
        expiresAt: new Date(Date.now() + otpTtlMs()),
      });

      return jsonOk({
        ok: true,
        identifier,
        channel,
        masked,
        message: "6-digit OTP sent via SMS to your mobile",
        expiresInSeconds: Math.floor(otpTtlMs() / 1000),
      });
    }

    const contact = parseContactInput(parsed.data.identifier);
    if (!contact) {
      return jsonError("Enter a valid 10-digit mobile number");
    }
    if (contact.kind === "email") {
      return jsonError(
        "OTP is sent only to a mobile number. Sign in with your email and password."
      );
    }

    const user = await User.findOne({ phone: contact.phone });

    if (!user) {
      return jsonError(
        "No account found. Please register first or check your email/mobile.",
        400
      );
    }
    if (!user.isActive) {
      return jsonError(
        "This account has been deactivated. Please contact support.",
        403
      );
    }

    const recentCount = await OtpSession.countDocuments({
      identifier: contact.kind === "phone" ? contact.phone : user.email,
      purpose: "login",
      createdAt: { $gte: new Date(Date.now() - SEND_WINDOW_MS) },
    });
    if (recentCount >= MAX_SENDS_PER_WINDOW) {
      return jsonError("Too many OTP requests. Please wait 15 minutes.", 429);
    }

    if (!user.phone) {
      return jsonError(
        "This account has no mobile number. Sign in with your email and password."
      );
    }

    const dispatched = await dispatchOtp(user.phone);
    const codeHash = dispatched.codeHash;
    const providerSessionId = dispatched.providerSessionId;
    const identifier = user.phone;
    const identifierType = "phone" as const;
    const channel = "sms" as const;
    const masked = maskPhone(user.phone);

    await OtpSession.deleteMany({ identifier, purpose: "login" });
    await OtpSession.create({
      identifier,
      identifierType,
      email: user.email,
      phone: user.phone ?? undefined,
      codeHash,
      providerSessionId,
      purpose: "login",
      expiresAt: new Date(Date.now() + otpTtlMs()),
    });

    return jsonOk({
      ok: true,
      identifier,
      channel,
      masked,
      message: "6-digit OTP sent via SMS to your mobile",
      expiresInSeconds: Math.floor(otpTtlMs() / 1000),
    });
  } catch (e) {
    console.error(e);
    const msg = e instanceof Error ? e.message : "Could not send OTP";
    return jsonError(msg, 500);
  }
}
