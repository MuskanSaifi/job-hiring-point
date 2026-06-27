import type { UserRole } from "@/types";

/** Legacy role value kept for JWT/DB migration compatibility. */
export type StoredUserRole = UserRole | "employer";

export function normalizeRole(role: string | undefined | null): UserRole | undefined {
  if (!role) return undefined;
  if (role === "employer") return "recruiter";
  if (role === "job_seeker" || role === "recruiter" || role === "admin") return role;
  return undefined;
}

export function roleAllowed(
  role: string | undefined,
  allowed: UserRole[]
): boolean {
  const normalized = normalizeRole(role);
  return !!normalized && allowed.includes(normalized);
}
