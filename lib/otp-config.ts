/** OTP length for SMS/email verification — keep app & web in sync (always 6). */
export const OTP_LENGTH = 6 as const;

export const OTP_PLACEHOLDER = "000000";

export function normalizeOtpInput(raw: string): string {
  return String(raw ?? "")
    .replace(/\D/g, "")
    .slice(0, OTP_LENGTH);
}

export function isCompleteOtp(raw: string): boolean {
  const digits = normalizeOtpInput(raw);
  return digits.length === OTP_LENGTH && new RegExp(`^\\d{${OTP_LENGTH}}$`).test(digits);
}

export function otpFieldLabel(): string {
  return `${OTP_LENGTH}-digit OTP`;
}

export function otpValidationMessage(): string {
  return `Enter the ${OTP_LENGTH}-digit OTP sent via SMS`;
}

export function otpDigitPattern(): RegExp {
  return new RegExp(`^\\d{${OTP_LENGTH}}$`);
}

/** Cryptographically-simple random N-digit OTP (always OTP_LENGTH). */
export function generateOtpCode(): string {
  const min = 10 ** (OTP_LENGTH - 1);
  const max = 10 ** OTP_LENGTH - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}
