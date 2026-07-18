import { jsonError } from "@/lib/api-helpers";

/** Public email registration is disabled — use POST /api/auth/otp/send + verify. */
export async function POST() {
  return jsonError(
    "Use email + OTP registration at /register. POST /api/auth/otp/send with purpose register.",
    403
  );
}
