import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import type { UserRole } from "@/types";
import { roleLabel } from "@/lib/auth-redirect";

const BENEFITS: Record<UserRole, string[]> = {
  job_seeker: [
    "Apply to jobs with one click",
    "Upload resume & get skill matches",
    "Free job alerts & saved jobs",
    "Chat with recruiters after applying",
  ],
  recruiter: [
    "Post jobs & reach screened candidates",
    "Applicant tracking dashboard",
    "Company profile (separate from seeker profiles)",
    "Chat with applicants after they apply",
  ],
  admin: [],
};

type AuthShellProps = {
  title: string;
  subtitle?: string;
  role?: UserRole;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({ title, subtitle, role = "job_seeker", children, footer }: AuthShellProps) {
  const benefits = BENEFITS[role] ?? BENEFITS.job_seeker;

  return (
    <div className="min-h-[calc(100vh-8rem)] overflow-x-hidden bg-gradient-to-br from-brand-50 via-white to-orange-50/30 px-4 py-8 md:py-12">
      <div className="mx-auto grid w-full max-w-5xl items-start gap-8 lg:grid-cols-[1fr_420px] lg:gap-12">
        {/* Left — trust panel (desktop) */}
        <div className="hidden lg:block">
          <Logo imageClassName="h-12 w-auto" />
          <h2 className="mt-8 text-3xl font-bold leading-tight text-brand">
            India&apos;s trusted job portal
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Join as a <strong>{roleLabel(role)}</strong> —{" "}
            {role === "recruiter"
              ? "set up your company, post jobs, and review applicants."
              : "build your profile, get matches, and apply in a few taps."}
          </p>
          <ul className="mt-8 space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-success" />
                {b}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-sm text-brand-muted">
            Trusted Hiring. Trusted Careers.
          </p>
        </div>

        {/* Right — form card */}
        <div className="w-full lg:max-w-[420px] lg:justify-self-end">
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo
              className="max-w-[min(68vw,180px)]"
              imageClassName="h-8 w-auto max-w-full sm:h-9"
            />
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_40px_-12px_rgba(0,45,98,0.12)] md:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
              {subtitle ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{subtitle}</p>
              ) : null}
            </div>
            {children}
          </div>

          {footer ? (
            <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
          ) : null}

          <p className="mt-4 text-center text-xs text-slate-400">
            <Link href="/" className="hover:text-brand-light hover:underline">
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
