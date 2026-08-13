import { User } from "@/models/User";
import { normalizeEmail, normalizePhone } from "@/lib/phone";
import { jsonError } from "@/lib/api-helpers";

export type AuthConflict = {
  field: "email" | "phone";
  message: string;
};

/** Find an existing account by normalized email and/or phone. */
export async function findAuthConflict(input: {
  email?: string | null;
  phone?: string | null;
}): Promise<AuthConflict | null> {
  const email = input.email ? normalizeEmail(input.email) : null;
  const phone = input.phone ? normalizePhone(input.phone) : null;

  if (email) {
    const byEmail = await User.findOne({ email }).select("_id email isActive").lean();
    if (byEmail) {
      return {
        field: "email",
        message: byEmail.isActive
          ? "This email is already registered. Please sign in instead."
          : "This email belongs to a deactivated account. Contact support.",
      };
    }
  }

  if (phone) {
    const byPhone = await User.findOne({ phone }).select("_id phone isActive").lean();
    if (byPhone) {
      return {
        field: "phone",
        message: byPhone.isActive
          ? "This mobile number is already registered. Please sign in instead."
          : "This mobile belongs to a deactivated account. Contact support.",
      };
    }
  }

  return null;
}

export function conflictResponse(conflict: AuthConflict) {
  return jsonError(conflict.message, 409);
}

/** Mongo duplicate key (E11000) → friendly 409 for email/phone unique indexes. */
export function duplicateKeyResponse(err: unknown) {
  const e = err as { code?: number; keyPattern?: Record<string, number>; message?: string };
  if (e?.code !== 11000) return null;
  if (e.keyPattern?.email || /email/i.test(e.message ?? "")) {
    return jsonError("This email is already registered. Please sign in instead.", 409);
  }
  if (e.keyPattern?.phone || /phone/i.test(e.message ?? "")) {
    return jsonError("This mobile number is already registered. Please sign in instead.", 409);
  }
  return jsonError("An account with these details already exists. Please sign in instead.", 409);
}
