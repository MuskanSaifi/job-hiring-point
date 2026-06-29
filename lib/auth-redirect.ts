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

export function loginUrl(
  role: AuthRoleParam,
  redirect?: string | null
): string {
  const safe = safeRedirect(redirect);
  const base = role === "recruiter" ? "/login/recruiter" : "/login/seeker";
  if (!safe) return base;
  return `${base}?redirect=${encodeURIComponent(safe)}`;
}

export function registerUrl(
  role: AuthRoleParam,
  redirect?: string | null
): string {
  const safe = safeRedirect(redirect);
  const base = role === "recruiter" ? "/register?role=recruiter" : "/register?role=seeker";
  if (!safe) return base;
  return `${base}&redirect=${encodeURIComponent(safe)}`;
}

/** Protected recruiter routes need a full document navigation when logged out. */
export function recruiterGateHref(
  target: string,
  isRecruiter: boolean
): { href: string; fullNavigation: boolean } {
  if (!target.startsWith("/recruiter") || isRecruiter) {
    return { href: target, fullNavigation: false };
  }
  return { href: loginUrl("recruiter", target), fullNavigation: true };
}
