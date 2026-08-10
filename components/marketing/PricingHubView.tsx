import Link from "next/link";
import { ArrowRight, Briefcase, Building2, Check, Shield, Users } from "lucide-react";

/**
 * Professional entry point — pick job seeker vs recruiter plans (separate pages).
 */
export function PricingHubView() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/80 via-white to-brand-50/40">
      <section className="relative overflow-hidden border-b border-brand-100 bg-[linear-gradient(160deg,#001a3d_0%,#002d62_50%,#003d82_100%)] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 30%, rgba(255,140,0,0.3), transparent 42%), radial-gradient(circle at 90% 10%, rgba(255,255,255,0.1), transparent 35%)",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 py-16 text-center md:py-20">
          <p className="text-sm font-medium text-white/60">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            {" / "}
            <span className="text-white/90">Packages</span>
          </p>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-brand-light">
            Job Hiring Point
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">
            Plans built for your role
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
            Job seekers and recruiters have different needs — so we keep their plans on
            separate pages. Choose your path below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs font-semibold uppercase tracking-wide text-white/55">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="size-3.5 text-brand-light" /> Trusted hiring platform
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5 text-brand-light" /> Clear, role-based pricing
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/pricing/job-seekers"
            className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Briefcase className="size-7" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-widest text-emerald-700">
              For job seekers
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">Career packages</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
              Basic (free), Standard, and Premium — tools for searching, applying,
              and growing your career. Separate from recruiter hiring plans.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              {[
                "Basic free forever to get started",
                "More alerts & insights on Standard",
                "Featured profile & prep on Premium",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  {f}
                </li>
              ))}
            </ul>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 group-hover:gap-3">
              View job seeker packages
              <ArrowRight className="size-4" />
            </span>
          </Link>

          <Link
            href="/pricing/recruiters"
            className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-light hover:shadow-lg"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-light">
              <Building2 className="size-7" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-widest text-brand-light">
              For recruiters
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">Hiring packages</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
              Basic, Standard, Premium, and Elite — post jobs, access candidates, and
              scale hiring with the package that fits your team.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              {[
                "Job posting & applicant tracking",
                "Resume database (Standard+)",
                "Dedicated support on higher plans",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-light" />
                  {f}
                </li>
              ))}
            </ul>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-brand group-hover:gap-3">
              View recruiter packages
              <ArrowRight className="size-4" />
            </span>
          </Link>
        </div>

        <p className="mt-10 text-center text-sm text-slate-500">
          Not sure where to start?{" "}
          <Link href="/job-seekers" className="font-semibold text-brand-light hover:underline">
            For job seekers
          </Link>
          {" · "}
          <Link href="/recruiters" className="font-semibold text-brand-light hover:underline">
            For recruiters
          </Link>
        </p>
      </section>
    </div>
  );
}
