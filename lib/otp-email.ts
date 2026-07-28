import bcrypt from "bcryptjs";
import { OTP_LENGTH, isCompleteOtp, generateOtpCode } from "@/lib/otp-config";

/** Send email OTP — always OTP_LENGTH digits; stores hash for verify */
export async function dispatchEmailOtp(email: string): Promise<{ codeHash: string }> {
  const code = generateOtpCode();
  if (!isCompleteOtp(code)) {
    throw new Error(`OTP must be exactly ${OTP_LENGTH} digits`);
  }

  if (process.env.NODE_ENV === "development") {
    console.log(`[OTP email] ${email}: ${code}`);
  } else {
    console.info(`[OTP email] ${OTP_LENGTH}-digit verification code generated for ${email}`);
  }

  return { codeHash: await bcrypt.hash(code, 10) };
}
