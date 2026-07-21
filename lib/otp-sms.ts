import bcrypt from "bcryptjs";
import { OTP_LENGTH } from "@/lib/otp-config";
import { normalizePhone } from "@/lib/phone";

function testCodes(): string[] {
  const list = process.env.OTP_TEST_CODES?.split(",").map((c) => c.trim()) ?? [];
  if (process.env.OTP_TEST_CODE) list.push(process.env.OTP_TEST_CODE.trim());
  return list.length ? list : ["999999"];
}

function isTestPhone(phone: string) {
  const test = process.env.OTP_TEST_PHONE;
  return test ? normalizePhone(test) === phone : false;
}

function generateCode() {
  const min = 10 ** (OTP_LENGTH - 1);
  const max = 10 ** OTP_LENGTH - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}

export async function dispatchOtp(phone: string): Promise<{ codeHash: string | null }> {
  if (isTestPhone(phone)) {
    const code = testCodes()[0]!;
    return { codeHash: await bcrypt.hash(code, 10) };
  }

  const apiKey = process.env.OTP_SMS_API_KEY;
  const baseUrl = process.env.OTP_SMS_BASE_URL ?? "https://2factor.in/API/V1";
  const template = process.env.OTP_SMS_TEMPLATE ?? "OTP2";

  if (!apiKey) {
    const code = generateCode();
    console.log(`[OTP dev] ${phone}: ${code}`);
    return { codeHash: await bcrypt.hash(code, 10) };
  }

  const url = `${baseUrl}/${apiKey}/SMS/${phone}/AUTOGEN3/${template}`;
  const res = await fetch(url);
  const data = (await res.json()) as { Status?: string; Details?: string };
  if (data.Status !== "Success") {
    throw new Error(data.Details ?? "Could not send OTP. Try again.");
  }
  return { codeHash: null };
}

export async function verifyOtpCode(
  phone: string | null,
  email: string | null,
  otp: string,
  codeHash: string | null
): Promise<boolean> {
  const { isRegistrationBypassOtp } = await import("@/services/registration-bypass.service");
  if (await isRegistrationBypassOtp(otp)) {
    return true;
  }

  if (phone && isTestPhone(phone) && testCodes().includes(otp.trim())) {
    return true;
  }

  if (codeHash) {
    return bcrypt.compare(otp.trim(), codeHash);
  }

  if (phone) {
    const apiKey = process.env.OTP_SMS_API_KEY;
    if (!apiKey) return false;

    const baseUrl = process.env.OTP_SMS_BASE_URL ?? "https://2factor.in/API/V1";
    const url = `${baseUrl}/${apiKey}/SMS/VERIFY3/${phone}/${otp.trim()}`;
    const res = await fetch(url);
    const data = (await res.json()) as { Status?: string };
    return data.Status === "Success";
  }

  return false;
}

export function otpTtlMs() {
  const mins = Number(process.env.OTP_TTL_MINUTES ?? 5);
  return mins * 60 * 1000;
}
