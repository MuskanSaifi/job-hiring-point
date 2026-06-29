import type { UserRole } from "@/types";

export type AuthRoleParam = "seeker" | "recruiter";

export function paramToRole(param: string | null | undefined): UserRole {
  if (param === "recruiter" || param === "employer") return "recruiter";
  return "job_seeker";
}

export function roleToParam(role: UserRole): AuthRoleParam {
  return role === "recruiter" ? "recruiter" : "seeker";
}

export function roleLabel(role: UserRole): string {
  if (role === "recruiter") return "Recruiter";
  if (role === "admin") return "Admin";
  return "Job Seeker";
}

export function safeRedirect(path: string | null | undefined): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  if (path.startsWith("/login") || path.startsWith("/register")) return null;
  return path;
}

export function dashboardForRole(role: UserRole): string {
  if (role === "job_seeker") return "/seeker/dashboard";
  if (role === "recruiter") return "/recruiter/dashboard";
  if (role === "admin") return "/admin";
  return "/";
}

export function onboardingForRole(role: UserRole): string {
  if (role === "job_seeker") return "/seeker/profile";
  return "/recruiter/company";
}

export function resolvePostAuthPath(
  role: UserRole,
  redirect: string | null,
  kind: "login" | "register"
): string {
  const safe = safeRedirect(redirect);
  if (safe) return safe;
  return kind === "register" ? onboardingForRole(role) : dashboardForRole(role);
}
