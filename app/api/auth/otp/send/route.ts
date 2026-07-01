import { connectDB } from "@/lib/db";
import { dispatchOtp, otpTtlMs } from "@/lib/otp-sms";
import { normalizePhone } from "@/lib/phone";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { OtpSession } from "@/models/OtpSession";
import { User } from "@/models/User";

const MAX_SENDS_PER_WINDOW = 5;
const SEND_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { phone: rawPhone, purpose, name, role: rawRole } = body as {
      phone?: string;
      purpose?: "register" | "login";
      name?: string;
      role?: string;
    };

    const phone = rawPhone ? normalizePhone(rawPhone) : null;
    if (!phone) {
      return jsonError("Enter a valid 10-digit Indian mobile number");
    }
    if (purpose !== "register" && purpose !== "login") {
      return jsonError("Invalid request");
    }

    await connectDB();

    const recentCount = await OtpSession.countDocuments({
      phone,
      createdAt: { $gte: new Date(Date.now() - SEND_WINDOW_MS) },
    });
    if (recentCount >= MAX_SENDS_PER_WINDOW) {
      return jsonError("Too many OTP requests. Please wait 15 minutes.", 429);
    }

    const existing = await User.findOne({ phone });

    if (purpose === "register") {
      if (!name?.trim()) return jsonError("Name is required");
      const role = normalizeRole(rawRole ?? "");
      if (!role || role === "admin" || (role !== "job_seeker" && role !== "recruiter")) {
        return jsonError("Invalid account type");
      }
      if (existing) {
        return jsonError("This mobile number is already registered. Try signing in.", 409);
      }
    } else if (!existing) {
      return jsonError(
        "No account with this mobile number. Please register first.",
        400
      );
    }

    const { codeHash } = await dispatchOtp(phone);

    await OtpSession.deleteMany({ phone, purpose });

    await OtpSession.create({
      phone,
      codeHash,
      purpose,
      name: purpose === "register" ? name?.trim() : undefined,
      role: purpose === "register" ? normalizeRole(rawRole ?? "") : undefined,
      expiresAt: new Date(Date.now() + otpTtlMs()),
    });

    return jsonOk({
      ok: true,
      message: "OTP sent to your mobile",
      expiresInSeconds: Math.floor(otpTtlMs() / 1000),
    });
  } catch (e) {
    console.error(e);
    const msg = e instanceof Error ? e.message : "Could not send OTP";
    return jsonError(msg, 500);
  }
}
