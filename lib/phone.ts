/** Normalize Indian mobile to 10 digits (6–9 prefix). */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return null;
}

export function formatPhoneDisplay(phone: string) {
  if (phone.length !== 10) return phone;
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
}

export function phonePlaceholderEmail(phone: string) {
  return `${phone}@phone.jobhiringpoint.com`;
}

export function isPhonePlaceholderEmail(email: string) {
  return /@phone\.jobhiringpoint\.com$/i.test(email.trim());
}

export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (isPhonePlaceholderEmail(email)) return null;
  return email;
}
