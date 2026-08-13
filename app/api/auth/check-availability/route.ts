import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { findAuthConflict } from "@/lib/auth-uniqueness";
import { normalizeEmail, normalizePhone } from "@/lib/phone";

/**
 * Early check before registration steps.
 * POST { email?: string, phone?: string }
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; phone?: string };
    const email = body.email?.trim() ? normalizeEmail(body.email) : null;
    const phone = body.phone?.trim() ? normalizePhone(body.phone) : null;

    if (!email && !phone) {
      return jsonError("Enter an email or mobile number to check");
    }
    if (body.email?.trim() && !email) {
      return jsonError("Enter a valid email address");
    }
    if (body.phone?.trim() && !phone) {
      return jsonError("Enter a valid 10-digit Indian mobile number");
    }

    await connectDB();
    const conflict = await findAuthConflict({ email, phone });
    if (conflict) {
      return jsonError(conflict.message, 409);
    }

    return jsonOk({
      ok: true,
      available: true,
      email: email ?? undefined,
      phone: phone ?? undefined,
    });
  } catch (e) {
    console.error(e);
    return jsonError("Could not check availability", 500);
  }
}
