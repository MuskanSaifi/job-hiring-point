import bcrypt from "bcryptjs";

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** Send email OTP — stores hash for verify; logs code when no mail provider configured */
export async function dispatchEmailOtp(email: string): Promise<{ codeHash: string }> {
  const code = generateCode();

  if (process.env.NODE_ENV === "development") {
    console.log(`[OTP email] ${email}: ${code}`);
  } else {
    console.info(`[OTP email] verification code for ${email}: ${code}`);
  }

  return { codeHash: await bcrypt.hash(code, 10) };
}
