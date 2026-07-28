import bcrypt from "bcryptjs";
import {
  OTP_LENGTH,
  normalizeOtpInput,
  isCompleteOtp,
  generateOtpCode,
} from "@/lib/otp-config";
import { normalizePhone } from "@/lib/phone";

function testCodes(): string[] {
  const list = process.env.OTP_TEST_CODES?.split(",").map((c) => c.trim()) ?? [];
  if (process.env.OTP_TEST_CODE) list.push(process.env.OTP_TEST_CODE.trim());
  const defaults = list.length ? list : ["999999"];
  return defaults.filter((c) => /^\d+$/.test(c) && c.length === OTP_LENGTH);
}

function isTestPhone(phone: string) {
  const test = process.env.OTP_TEST_PHONE;
  return test ? normalizePhone(test) === phone : false;
}

export { generateOtpCode };

/** 2Factor expects India numbers as 91 + 10 digits for reliable SMS. */
function toSmsPhone(phone10: string): string {
  const normalized = normalizePhone(phone10);
  if (!normalized) throw new Error("Invalid mobile number");
  return `91${normalized}`;
}

export type DispatchOtpResult = {
  codeHash: string;
  providerSessionId: string | null;
  channel: "sms";
};

/**
 * Send OTP via SMS only (never Voice / call).
 * We generate a 6-digit code ourselves and push it through 2Factor SMS template API.
 * Verification uses our codeHash — no dependency on provider session / voice fallback.
 */
export async function dispatchOtp(phone: string): Promise<DispatchOtpResult> {
  const code = isTestPhone(phone) ? testCodes()[0] ?? generateOtpCode() : generateOtpCode();

  if (!isCompleteOtp(code)) {
    throw new Error(`OTP must be exactly ${OTP_LENGTH} digits`);
  }

  const codeHash = await bcrypt.hash(code, 10);

  if (isTestPhone(phone)) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[OTP test phone] ${phone}: ${code}`);
    }
    return { codeHash, providerSessionId: null, channel: "sms" };
  }

  const apiKey = process.env.OTP_SMS_API_KEY?.trim();
  const baseUrl = (process.env.OTP_SMS_BASE_URL ?? "https://2factor.in/API/V1").replace(/\/$/, "");
  const template = (process.env.OTP_SMS_TEMPLATE ?? "OTP2").trim();

  // No API key → local/dev: log code, still SMS-shaped flow
  if (!apiKey) {
    console.log(`[OTP SMS dev] ${phone}: ${code}`);
    return { codeHash, providerSessionId: null, channel: "sms" };
  }

  // Manual SMS OTP — path is /SMS/{phone}/{otp}/{template}
  // Do NOT use /VOICE/… or AUTOGEN3 multi-channel (can trigger phone calls).
  const smsPhone = toSmsPhone(phone);
  const url = `${baseUrl}/${apiKey}/SMS/${smsPhone}/${code}/${encodeURIComponent(template)}`;

  const res = await fetch(url, { method: "GET", cache: "no-store" });
  let data: { Status?: string; Details?: string } = {};
  try {
    data = (await res.json()) as { Status?: string; Details?: string };
  } catch {
    throw new Error("Could not send SMS OTP. Try again.");
  }

  if (data.Status !== "Success") {
    const detail = data.Details ?? "Could not send SMS OTP. Try again.";
    // Surface clear error if template/credits issue
    throw new Error(detail);
  }

  // Optional session id for logging; verify uses codeHash
  const providerSessionId = data.Details?.trim() || null;
  return { codeHash, providerSessionId, channel: "sms" };
}

export async function verifyOtpCode(
  phone: string | null,
  email: string | null,
  otp: string,
  codeHash: string | null,
  _providerSessionId?: string | null
): Promise<boolean> {
  const trimmed = normalizeOtpInput(otp);
  if (!isCompleteOtp(trimmed)) return false;

  const { isRegistrationBypassOtp } = await import("@/services/registration-bypass.service");
  if (await isRegistrationBypassOtp(trimmed)) {
    return true;
  }

  if (phone && isTestPhone(phone) && testCodes().includes(trimmed)) {
    return true;
  }

  // Primary path: our hashed 6-digit SMS / email OTP
  if (codeHash) {
    return bcrypt.compare(trimmed, codeHash);
  }

  // Legacy fallback only if an old AUTOGEN session had no hash (should be rare)
  const apiKey = process.env.OTP_SMS_API_KEY?.trim();
  if (!apiKey || !phone) return false;

  const baseUrl = (process.env.OTP_SMS_BASE_URL ?? "https://2factor.in/API/V1").replace(/\/$/, "");
  const smsPhone = toSmsPhone(phone);
  const url = `${baseUrl}/${apiKey}/SMS/VERIFY3/${smsPhone}/${trimmed}`;
  const res = await fetch(url, { method: "GET", cache: "no-store" });
  const data = (await res.json()) as { Status?: string };
  return data.Status === "Success";
}

export function otpTtlMs() {
  const mins = Number(process.env.OTP_TTL_MINUTES ?? 5);
  return mins * 60 * 1000;
}
