import Link from "next/link";
import {
  Building2,
  Check,
  Crown,
  MessageSquare,
  Rocket,
  Search,
  UserCheck,
  Zap,
} from "lucide-react";
import { PackagePricingTrust } from "@/components/marketing/PackagePricingTrust";
import { PackageCompareTable } from "@/components/marketing/PackageCompareTable";
import {
  formatInr,
  RECRUITER_PACKAGE_PRICES,
} from "@/lib/marketing-packages";

const SERVICES = [
  {
    icon: Building2,
    title: "Job posting",
    desc: "Post vacancies, manage listings, and attract qualified candidates.",
  },
  {
    icon: UserCheck,
    title: "Candidate search",
    desc: "Connect with verified, job-ready professionals from a wide talent pool.",
  },
  {
    icon: Search,
    title: "Applicant tracking",
    desc: "Review, shortlist, and manage applications in one dashboard.",
  },
  {
    icon: MessageSquare,
    title: "Recruitment support",
    desc: "Assistance from posting and applications to shortlisting and interviews.",
  },
] as const;

const PLANS = [
  {
    key: "basic" as const,
    label: "Basic",
    icon: Building2,
    badge: null as string | null,
    description: "For occasional hiring and getting started on the platform.",
    features: [
      "1 active job posting",
      "Live for 30 days",
      "Up to 100 candidate applications",
      "Company profile display",
      "Email support",
    ],
    cta: { label: "Get Basic", href: "/register?role=recruiter" },
    highlighted: false,
  },
  {
    key: "standard" as const,
    label: "Standard",
    icon: Zap,
    badge: "Most popular",
    description: "For growing businesses with regular hiring needs.",
    features: [
      "5 active job postings",
      "45 days job visibility",
      "Unlimited candidate applications",
      "Featured company profile",
      "Resume database access",
      "Priority email support",
    ],
    cta: { label: "Choose Standard", href: "/register?role=recruiter" },
    highlighted: true,
  },
  {
    key: "premium" as const,
    label: "Premium",
    icon: Crown,
    badge: null as string | null,
    description: "For companies hiring multiple roles with advanced tools.",
    features: [
      "10 active job postings",
      "Featured job listing",
      "Resume search and download",
      "AI candidate matching",
      "Interview scheduling support",
      "Dedicated account manager",
      "Priority customer support",
    ],
    cta: { label: "Get Premium", href: "/register?role=recruiter" },
    highlighted: false,
  },
  {
    key: "elite" as const,
    label: "Elite",
    icon: Rocket,
    badge: "Enterprise",
    description: "For continuous or bulk recruitment with full-service support.",
    features: [
      "Unlimited job postings",
      "Unlimited resume access",
      "Premium employer branding",
      "Bulk hiring support",
      "Dedicated recruitment consultant",
      "Advanced hiring analytics",
      "HR employee dashboard",
      "24×7 customer support",
    ],
    cta: {
      label: "Talk to sales",
      href: "mailto:info@jobhiringpoint.com?subject=Elite%20plan%20enquiry",
    },
    highlighted: false,
  },
] as const;

const COMPARE_COLUMNS = ["Basic", "Standard", "Premium", "Elite"];

const COMPARE_ROWS = [
  { label: "Active job postings", values: ["1", "5", "10", "Unlimited"] },
  { label: "Job visibility", values: ["30 days", "45 days", "Subscription", "Subscription"] },
  { label: "Candidate applications", values: ["Up to 100", "Unlimited", "Unlimited", "Unlimited"] },
  { label: "Company profile", values: [true, true, true, true] },
  { label: "Featured company profile", values: [false, true, true, true] },
  { label: "Featured job listing", values: [false, false, true, true] },
  { label: "Resume database access", values: [false, true, true, true] },
  { label: "Resume search & download", values: [false, false, true, true] },
  { label: "AI candidate matching", values: [false, false, true, true] },
  { label: "Interview scheduling", values: [false, false, true, true] },
  { label: "Dedicated account manager", values: [false, false, true, true] },
  { label: "Bulk hiring support", values: [false, false, false, true] },
  { label: "Hiring analytics / HR dashboard", values: [false, false, false, true] },
  { label: "24×7 support", values: [false, false, false, true] },
  { label: "Email / priority support", values: [true, true, true, true] },
] as const;

const FAQ = [
  {
    q: "What are the published prices?",
    a: `Basic ${formatInr(RECRUITER_PACKAGE_PRICES.basic.amount)} / 30 days · Standard ${formatInr(RECRUITER_PACKAGE_PRICES.standard.amount)} / 30 days · Premium ${formatInr(RECRUITER_PACKAGE_PRICES.premium.amount)} / month · Elite ${formatInr(RECRUITER_PACKAGE_PRICES.elite.amount)} / month. GST extra where applicable.`,
  },
  {
    q: "How do I choose the right hiring plan?",
    a: "Basic — for occasional hiring. Standard — for growing businesses with regular hiring. Premium — for companies hiring multiple roles. Elite — for organizations with continuous or bulk recruitment needs.",
  },
  {
    q: "How long will my job posting remain active?",
    a: "Basic: 30 days. Standard: 45 days. Premium & Elite: as per your active subscription and package terms.",
  },
  {
    q: "What is Featured Company Profile and Featured Job Listing?",
    a: "These features give your company and job postings greater visibility on the platform, helping attract more qualified applicants.",
  },
  {
    q: "What is Resume Database Access?",
    a: "It allows employers to search, view, and download candidate resumes based on skills, experience, qualification, and location. Available from the Standard plan onward.",
  },
  {
    q: "Can I change or cancel my subscription later?",
    a: "Yes — you can upgrade, renew, or modify your subscription according to your hiring needs. Contact our support team for assistance.",
  },
] as const;

export function RecruiterPackagesView() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/80 via-white to-brand-50/40">
      <section className="relative overflow-hidden border-b border-brand-100 bg-[linear-gradient(160deg,#001a3d_0%,#002d62_45%,#003d82_100%)] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(255,140,0,0.35), transparent 45%)",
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
            <span className="text-white/90">Recruiters</span>
          </p>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-brand-light">
            For recruiters & employers
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight md:text-5xl">
            Hiring packages that scale with your team
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
            Post jobs, manage applicants, and access talent with Basic, Standard, Premium,
            or Elite. Job seeker plans live on a separate page — this page is for hiring
            only.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register?role=recruiter"
              className="rounded-xl bg-brand-light px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-light/30 hover:bg-brand-lighter"
            >
              Start hiring
            </Link>
            <Link
              href="/pricing/job-seekers"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
            >
              Looking for a job instead?
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-brand-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <h2 className="text-2xl font-bold text-slate-900">Recruiter services</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Tools built for employers — posting, sourcing, and hiring support.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-light">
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
          <p className="text-xs font-bold uppercase tracking-widest text-brand-light">
            Hiring packages
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
            Choose your plan
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            Clear INR pricing. GST extra where applicable.
          </p>
        </div>

        <div className="mt-8">
          <PackagePricingTrust tone="brand" />
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const price = RECRUITER_PACKAGE_PRICES[plan.key];
            return (
              <div
                key={plan.key}
                className={`relative flex flex-col rounded-3xl border p-6 shadow-sm transition hover:shadow-md ${
                  plan.highlighted
                    ? "border-brand-light bg-white ring-2 ring-brand-light/30 xl:scale-[1.02]"
                    : "border-slate-200 bg-white hover:border-brand-100"
                }`}
              >
                {plan.badge ? (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-md ${
                      plan.highlighted ? "bg-brand-light" : "bg-brand"
                    }`}
                  >
                    {plan.badge}
                  </span>
                ) : null}
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl ${
                      plan.highlighted
                        ? "bg-brand-light text-white"
                        : "bg-brand-50 text-brand-light"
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
                      ? "bg-brand-light text-white shadow-md shadow-brand-light/25 hover:bg-brand"
                      : "border-2 border-brand-200 bg-white text-brand hover:border-brand-light hover:bg-brand-50"
                  }`}
                >
                  {plan.cta.label}
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Already recruiting?{" "}
          <Link
            href="/recruiter/subscription"
            className="font-semibold text-brand-light hover:underline"
          >
            Manage subscription →
          </Link>
        </p>
      </section>

      <PackageCompareTable
        title="Advantages by plan"
        columns={[...COMPARE_COLUMNS]}
        rows={COMPARE_ROWS.map((r) => ({ label: r.label, values: [...r.values] }))}
        accent="brand"
      />

      <section className="border-t border-brand-100 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            Recruiter FAQ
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

      <section className="border-t border-brand-100 bg-[linear-gradient(160deg,#001a3d_0%,#002d62_100%)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center md:py-16">
          <h2 className="text-2xl font-bold md:text-3xl">Ready to hire?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-white/75">
            Register as a recruiter, set up your company profile, and post your first job.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/register?role=recruiter"
              className="rounded-xl bg-brand-light px-7 py-3.5 text-sm font-bold text-white hover:bg-brand-lighter"
            >
              Register as recruiter
            </Link>
            <a
              href="mailto:info@jobhiringpoint.com"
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
