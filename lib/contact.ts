import { normalizeEmail, normalizePhone } from "@/lib/phone";

export type ParsedContact =
  | { kind: "phone"; phone: string; email?: string }
  | { kind: "email"; email: string; phone?: string };

/** Parse login/register contact input — email or 10-digit mobile */
export function parseContactInput(raw: string): ParsedContact | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes("@")) {
    const email = normalizeEmail(trimmed);
    return email ? { kind: "email", email } : null;
  }

  const phone = normalizePhone(trimmed);
  return phone ? { kind: "phone", phone } : null;
}

export function contactDisplay(contact: ParsedContact): string {
  if (contact.kind === "email") return contact.email;
  return `+91 ${contact.phone.slice(0, 5)} ${contact.phone.slice(5)}`;
}
