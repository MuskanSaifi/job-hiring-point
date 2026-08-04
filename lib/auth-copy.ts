import type { UserRole } from "@/types";
import { roleLabel } from "@/lib/auth-redirect";

export function authSubtitle(kind: "login" | "register", role: UserRole): string {
  if (kind === "login") {
    return role === "recruiter"
      ? "Sign in as a recruiter with email or mobile OTP. Then manage jobs & applicants."
      : "Sign in as a job seeker with email or mobile OTP. Then search & apply to jobs.";
  }
  return role === "recruiter"
    ? "Create a recruiter account — next you’ll set up your company profile."
    : "Create a job seeker account — next you’ll add skills, resume & preferences.";
}

export function afterAuthHint(role: UserRole, kind: "login" | "register"): string {
  if (kind === "register") {
    return role === "recruiter"
      ? "Next: company name, website & hiring profile"
      : "Next: headline, skills, location & resume";
  }
  return role === "recruiter"
    ? "You’ll open your recruiter dashboard"
    : "You’ll open your seeker dashboard";
}

export { roleLabel };
