import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Check,
  Crown,
  Rocket,
  Shield,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  SUBSCRIPTION_JOB_LIMITS,
  getFeaturedDailyPaise,
  getSubscriptionPlans,
} from "@/lib/plans";

const COMPARISON = [
  { label: "Active job postings", free: "2", pro: "20", premium: "Unlimited" },
  { label: "Company profile page", free: true, pro: true, premium: true },
  { label: "Applicant tracking (ATS)", free: true, pro: true, premium: true },
  { label: "Chat with applicants", free: true, pro: true, premium: true },
  { label: "Featured job boost", free: false, pro: true, premium: true },
  { label: "Browse candidates", free: true, pro: true, premium: true },
  { label: "Email support", free: false, pro: true, premium: true },
  { label: "Priority moderation", free: false, pro: false, premium: true },
] as const;

const FAQ = [
  {
    q: "Is Job Hiring Point free for job seekers?",
    a: "Yes — job seekers can register, search jobs, apply, upload resumes, and use job alerts at no cost.",
  },
  {
    q: "What counts as an active job?",
    a: "Draft, pending review, and published jobs all count toward your plan limit until you close or delete them.",
  },
  {
    q: "How do featured jobs work?",
    a: "After your job is published, you can boost it from the job editor. Featured jobs appear at the top of search and on the homepage for 14 days.",
  },
  {
    q: "Can I upgrade or downgrade anytime?",
    a: "Yes. Upgrade from your subscription dashboard. When a paid plan expires, your account returns to the free tier limits.",
  },
  {
    q: "Are payments secure?",
    a: "All payments are processed through Razorpay with industry-standard encryption. We never store your card details.",
  },
] as const;

function formatInr(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function CellValue({ value }: { value: boolean | string }) {
  if (typeof value === "string") {
    return <span className="text-sm font-semibold text-slate-800">{value}</span>;
  }
  return value ? (
    <Check className="mx-auto size-5 text-emerald-600" aria-label="Included" />
  ) : (
    <span className="text-slate-300" aria-label="Not included">
      —
    </span>
  );
}

export function PricingView() {
  const paid = getSubscriptionPlans();
  const featuredDaily = getFeaturedDailyPaise();
  const featured14Day = featuredDaily * 14;

  const tiers = [
    {
      key: "free" as const,
      label: "Free",
      icon: Building2,
      amount: "₹0",
      period: "forever",
      cap: SUBSCRIPTION_JOB_LIMITS.free,
      description: "Perfect for trying the platform or hiring for one role.",
      features: [
        "2 active job postings",
        "Company profile & branding",
        "Applicant tracking dashboard",
        "Real-time chat with applicants",
      ],
      cta: { label: "Start for free", href: "/register?role=recruiter" },
      highlighted: false,
    },
    {
      key: "pro" as const,
      label: "Pro",
      icon: Zap,
      amount: formatInr(paid.pro.amountPaise),
      period: `per ${paid.pro.durationDays} days`,
      cap: SUBSCRIPTION_JOB_LIMITS.pro,
      description: "Best for growing teams posting multiple roles each month.",
      features: [
        "20 active job postings",
        "Featured job boost available",
        "Full ATS & candidate chat",
        "Email support",
      ],
      cta: { label: "Get Pro", href: "/recruiter/subscription" },
      highlighted: true,
    },
    {
      key: "premium" as const,
      label: "Premium",
      icon: Crown,
      amount: formatInr(paid.premium.amountPaise),
      period: `per ${paid.premium.durationDays} days`,
      cap: SUBSCRIPTION_JOB_LIMITS.premium,
      description: "For agencies and high-volume recruiters who need no limits.",
      features: [
        "Unlimited active jobs",
        "Priority job moderation",
        "Featured boosts & analytics",
        "Dedicated support",
      ],
      cta: { label: "Get Premium", href: "/recruiter/subscription" },
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/80 via-white to-brand-50/40">
      {/* Hero */}
      <section className="border-b border-brand-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <p className="text-sm font-medium text-brand-light">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            {" / "}
            <span className="text-slate-500">Pricing</span>
          </p>
          <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand">
                <Sparkles className="size-3.5" />
                Simple, transparent pricing
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
                Hire smarter with plans that scale
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 md:text-lg">
                Post jobs, track applicants, and reach screened candidates. Job seekers
                always use the platform for free.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
                <Users className="size-8 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-emerald-900">Job seekers</p>
                  <p className="text-2xl font-extrabold text-emerald-700">Free forever</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 px-5 py-4">
                <Shield className="size-8 text-brand-light" />
                <div>
                  <p className="text-sm font-bold text-brand">Secure payments</p>
                  <p className="text-sm text-slate-600">Powered by Razorpay</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Plan cards */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          {tiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.key}
                className={`relative flex flex-col rounded-3xl border p-6 shadow-sm transition hover:shadow-lg md:p-8 ${
                  tier.highlighted
                    ? "border-brand-light bg-white shadow-brand-light/10 ring-2 ring-brand-light lg:scale-[1.02]"
                    : "border-slate-200 bg-white hover:border-brand-100"
                }`}
              >
                {tier.highlighted ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-light px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-md">
                    Most popular
                  </span>
                ) : null}

                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${
                      tier.highlighted
                        ? "bg-brand-light text-white"
                        : "bg-brand-50 text-brand-light"
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{tier.label}</h2>
                </div>

                <p className="mt-4 text-sm text-slate-500">{tier.description}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                    {tier.amount}
                  </span>
                  <span className="text-sm text-slate-500">/{tier.period}</span>
                </div>

                <p className="mt-2 text-sm font-medium text-brand">
                  {Number.isFinite(tier.cap)
                    ? `Up to ${tier.cap} active jobs`
                    : "Unlimited active jobs"}
                </p>

                <ul className="mt-6 flex flex-1 flex-col gap-3 border-t border-slate-100 pt-6">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.cta.href}
                  className={`mt-8 block rounded-xl py-3.5 text-center text-sm font-bold transition ${
                    tier.highlighted
                      ? "bg-brand-light text-white shadow-md shadow-brand-light/25 hover:bg-brand"
                      : "border-2 border-brand-200 bg-white text-brand hover:border-brand-light hover:bg-brand-50"
                  }`}
                >
                  {tier.cta.label}
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Already a recruiter?{" "}
          <Link
            href="/recruiter/subscription"
            className="font-semibold text-brand-light hover:underline"
          >
            Manage subscription & billing →
          </Link>
        </p>
      </section>

      {/* Featured boost */}
      <section className="border-y border-brand-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-700">
                <Rocket className="size-3.5" />
                Add-on
              </span>
              <h2 className="mt-3 text-2xl font-bold text-slate-900 md:text-3xl">
                Featured job boost
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Pin your published job to the top of search results and the homepage
                carousel. Pay only when you need extra visibility — no plan upgrade
                required.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <BadgeCheck className="size-4 text-amber-600" />
                  14 days of featured placement
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="size-4 text-amber-600" />
                  Appears first in job search
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="size-4 text-amber-600" />
                  Homepage carousel visibility
                </li>
              </ul>
            </div>
            <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-8 text-center shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-amber-800">
                Starting from
              </p>
              <p className="mt-2 text-5xl font-extrabold text-amber-900">
                {formatInr(featuredDaily)}
              </p>
              <p className="text-sm text-amber-800">per day</p>
              <p className="mt-4 rounded-xl bg-white/80 px-4 py-3 text-sm text-slate-700">
                Typical 14-day boost:{" "}
                <strong className="text-amber-900">{formatInr(featured14Day)}</strong>
              </p>
              <Link
                href="/recruiter/jobs"
                className="mt-6 inline-block rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-amber-700"
              >
                Boost a published job
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">
          Compare plans
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
          Everything you need to post jobs and manage hiring in one place.
        </p>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="px-5 py-4 font-semibold text-slate-600">Feature</th>
                <th className="px-5 py-4 text-center font-semibold text-slate-900">Free</th>
                <th className="px-5 py-4 text-center font-semibold text-brand">Pro</th>
                <th className="px-5 py-4 text-center font-semibold text-slate-900">Premium</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row, i) => (
                <tr
                  key={row.label}
                  className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}
                >
                  <td className="px-5 py-3.5 font-medium text-slate-700">{row.label}</td>
                  <td className="px-5 py-3.5 text-center">
                    <CellValue value={row.free} />
                  </td>
                  <td className="px-5 py-3.5 text-center bg-brand-50/30">
                    <CellValue value={row.pro} />
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <CellValue value={row.premium} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-brand-100 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            Frequently asked questions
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
                    <span className="text-brand-light transition group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-brand-100">
        <div className="mx-auto max-w-6xl px-4 py-12 text-center md:py-16">
          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Ready to hire on Job Hiring Point?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-600">
            Create your recruiter account, set up your company profile, and post your
            first job in minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/register?role=recruiter"
              className="rounded-xl bg-brand-light px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-brand"
            >
              Post a job — it&apos;s free to start
            </Link>
            <Link
              href="/hire"
              className="rounded-xl border-2 border-brand-200 px-8 py-3.5 text-sm font-bold text-brand hover:bg-brand-50"
            >
              Talk to our team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
