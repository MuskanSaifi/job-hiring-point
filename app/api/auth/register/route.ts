import { jsonError } from "@/lib/api-helpers";

/** Public email registration is disabled — use POST /api/auth/otp/send + verify. */
export async function POST() {
  return jsonError(
    "Email registration is disabled. Please register with your mobile number and OTP.",
    403
  );
}
