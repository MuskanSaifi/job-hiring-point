import Link from "next/link";
import {
  Briefcase,
  Check,
  Compass,
  Crown,
  GraduationCap,
  MessageSquare,
  Search,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { PackagePricingTrust } from "@/components/marketing/PackagePricingTrust";
import { PackageCompareTable } from "@/components/marketing/PackageCompareTable";
import {
  formatInr,
  SEEKER_PACKAGE_PRICES,
} from "@/lib/marketing-packages";

const SERVICES = [
  {
    icon: Search,
    title: "Job search",
    desc: "Explore openings that match your skills, location, and career goals.",
  },
  {
    icon: Upload,
    title: "Profile & resume",
    desc: "Build one profile and apply faster with resume upload and preferences.",
  },
  {
    icon: Sparkles,
    title: "Recommendations",
    desc: "Get matched to roles based on your skills and experience.",
  },
  {
    icon: GraduationCap,
    title: "Internships & fresher roles",
    desc: "Kick-start your career with entry-level and internship opportunities.",
  },
  {
    icon: Compass,
    title: "Career guidance",
    desc: "Tips, interview prep, and industry insights to grow professionally.",
  },
  {
    icon: MessageSquare,
    title: "Interview prep",
    desc: "Practical guidance to help you make a lasting impression.",
  },
] as const;

const PLANS = [
  {
    key: "basic" as const,
    label: "Basic",
    icon: Briefcase,
    badge: "Free",
    description: "Everything you need to start applying — at no cost.",
    features: [
      "Job search & apply",
      "Job seeker profile",
      "Resume upload",
      "Save up to 20 jobs",
      "3 job alerts",
      "Application tracking",
      "Career tips library",
    ],
    cta: { label: "Get started free", href: "/register?role=seeker" },
    highlighted: false,
  },
  {
    key: "standard" as const,
    label: "Standard",
    icon: Zap,
    badge: "Most popular",
    description: "More visibility and smarter matches for active job hunting.",
    features: [
      "Everything in Basic",
      "Unlimited saved jobs",
      "Unlimited job alerts",
      "Priority in recommendations",
      "Profile strength insights",
      "Resume tips checklist",
      "Email support",
    ],
    cta: {
      label: "Choose Standard",
      href: "mailto:info@jobhiringpoint.com?subject=Job%20seeker%20Standard%20plan",
    },
    highlighted: true,
  },
  {
    key: "premium" as const,
    label: "Premium",
    icon: Crown,
    badge: null as string | null,
    description: "Stand out to recruiters with boosted profile and career support.",
    features: [
      "Everything in Standard",
      "Featured seeker profile",
      "AI job matching boost",
      "Interview preparation kit",
      "Resume review guidance",
      "Early access to new jobs",
      "Priority email support",
      "Career advisor support",
    ],
    cta: {
      label: "Get Premium",
      href: "mailto:info@jobhiringpoint.com?subject=Job%20seeker%20Premium%20plan",
    },
    highlighted: false,
  },
] as const;

const COMPARE_COLUMNS = ["Basic", "Standard", "Premium"];

const COMPARE_ROWS = [
  { label: "Job search & apply", values: [true, true, true] },
  { label: "Job seeker profile & resume", values: [true, true, true] },
  { label: "Saved jobs", values: ["Up to 20", "Unlimited", "Unlimited"] },
  { label: "Job alerts", values: ["3 alerts", "Unlimited", "Unlimited"] },
  { label: "Application tracking", values: [true, true, true] },
  { label: "Career tips library", values: [true, true, true] },
  { label: "Priority recommendations", values: [false, true, true] },
  { label: "Profile strength insights", values: [false, true, true] },
  { label: "Featured seeker profile", values: [false, false, true] },
  { label: "AI job matching boost", values: [false, false, true] },
  { label: "Interview preparation kit", values: [false, false, true] },
  { label: "Resume review guidance", values: [false, false, true] },
  { label: "Early access to new jobs", values: [false, false, true] },
  { label: "Career advisor support", values: [false, false, true] },
  { label: "Priority email support", values: [false, true, true] },
] as const;

const FAQ = [
  {
    q: "What are the published prices?",
    a: `Basic is free (₹0). Standard ${formatInr(SEEKER_PACKAGE_PRICES.standard.amount)} / month. Premium ${formatInr(SEEKER_PACKAGE_PRICES.premium.amount)} / month. GST extra where applicable.`,
  },
  {
    q: "Is the Basic plan really free?",
    a: "Yes. Basic is free forever — search, apply, profile, and core tools included. Upgrade only if you want extra visibility and career support.",
  },
  {
    q: "How do I choose the right job seeker plan?",
    a: "Basic — getting started. Standard — active job hunting with more alerts and insights. Premium — boosted profile, interview prep, and career advisor support.",
  },
  {
    q: "Can I upgrade or change plans later?",
    a: "Yes. Contact support to upgrade, renew, or modify your plan based on your career goals.",
  },
  {
    q: "Where are recruiter / hiring packages?",
    a: "Employer hiring plans (Basic–Elite) are on a separate page for recruiters only.",
  },
] as const;

export function SeekerPackagesView() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/40 via-white to-brand-50/30">
      <section className="relative overflow-hidden border-b border-emerald-100 bg-[linear-gradient(160deg,#064e3b_0%,#065f46_45%,#047857_100%)] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2), transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 md:py-16">
          <p className="text-sm font-medium text-white/70">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            {" / "}
            <Link href="/pricing" className="hover:underline">
              Packages
            </Link>
            {" / "}
            <span className="text-white/90">Job seekers</span>
          </p>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
            For job seekers
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight md:text-5xl">
            Career packages for every stage
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Three plans built for candidates — Basic (free), Standard, and Premium.
            Recruiter hiring packages stay on a separate page.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register?role=seeker"
              className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-900 shadow-md hover:bg-emerald-50"
            >
              Start with Basic — free
            </Link>
            <Link
              href="/pricing/recruiters"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
            >
              Hiring? View recruiter packages
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-emerald-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <h2 className="text-2xl font-bold text-slate-900">Job seeker services</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Tools designed for candidates — search, apply, grow.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="packages" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Job seeker packages
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
            Choose your plan
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            Start free on Basic, or upgrade with clear monthly pricing.
          </p>
        </div>

        <div className="mt-8">
          <PackagePricingTrust tone="emerald" />
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const price = SEEKER_PACKAGE_PRICES[plan.key];
            return (
              <div
                key={plan.key}
                className={`relative flex flex-col rounded-3xl border p-6 shadow-sm transition hover:shadow-md ${
                  plan.highlighted
                    ? "border-emerald-500 bg-white ring-2 ring-emerald-500/25"
                    : "border-slate-200 bg-white hover:border-emerald-200"
                }`}
              >
                {plan.badge ? (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-md ${
                      plan.highlighted ? "bg-emerald-600" : "bg-emerald-800"
                    }`}
                  >
                    {plan.badge}
                  </span>
                ) : null}

                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl ${
                      plan.highlighted
                        ? "bg-emerald-600 text-white"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{plan.label}</h3>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500">{plan.description}</p>

                <div className="mt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                      {formatInr(price.amount)}
                    </span>
                    <span className="text-xs text-slate-500">/{price.periodShort}</span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-slate-400">
                    Published rate · {price.period}
                  </p>
                </div>

                <ul className="mt-5 flex flex-1 flex-col gap-2.5 border-t border-slate-100 pt-5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.cta.href}
                  className={`mt-6 block rounded-xl py-3 text-center text-sm font-bold transition ${
                    plan.highlighted
                      ? "bg-emerald-600 text-white shadow-md hover:bg-emerald-700"
                      : "border-2 border-emerald-200 bg-white text-emerald-800 hover:border-emerald-400 hover:bg-emerald-50"
                  }`}
                >
                  {plan.cta.label}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <PackageCompareTable
        title="Advantages by plan"
        columns={[...COMPARE_COLUMNS]}
        rows={COMPARE_ROWS.map((r) => ({ label: r.label, values: [...r.values] }))}
        accent="emerald"
      />

      <section className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            Job seeker FAQ
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-slate-200 bg-slate-50/50 open:bg-white open:shadow-sm"
              >
                <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-slate-900 marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center justify-between gap-3">
                    {item.q}
                    <span className="text-emerald-600 transition group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}{" "}
                  {item.q.includes("recruiter") ? (
                    <Link
                      href="/pricing/recruiters"
                      className="font-semibold text-brand-light hover:underline"
                    >
                      View recruiter packages →
                    </Link>
                  ) : null}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-emerald-100 bg-emerald-950 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center md:py-16">
          <h2 className="text-2xl font-bold md:text-3xl">Ready to grow your career?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-white/75">
            Start free on Basic ({formatInr(SEEKER_PACKAGE_PRICES.basic.amount)}), or upgrade —
            Standard {formatInr(SEEKER_PACKAGE_PRICES.standard.amount)}/mo · Premium{" "}
            {formatInr(SEEKER_PACKAGE_PRICES.premium.amount)}/mo.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/register?role=seeker"
              className="rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
            >
              Create free account
            </Link>
            <a
              href="mailto:info@jobhiringpoint.com?subject=Job%20seeker%20packages"
              className="rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/20"
            >
              info@jobhiringpoint.com
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
