import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";
import { SUBSCRIPTION_JOB_LIMITS, getSubscriptionPlans } from "@/lib/plans";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  const paid = getSubscriptionPlans();

  const tiers = [
    {
      key: "free",
      label: "Free",
      amount: "₹0",
      sub: "forever",
      cap: SUBSCRIPTION_JOB_LIMITS.free,
    },
    {
      key: "pro",
      label: "Pro",
      amount: `₹${(paid.pro.amountPaise / 100).toLocaleString("en-IN")}`,
      sub: `/${paid.pro.durationDays} days`,
      cap: SUBSCRIPTION_JOB_LIMITS.pro,
    },
    {
      key: "premium",
      label: "Premium",
      amount: `₹${(paid.premium.amountPaise / 100).toLocaleString("en-IN")}`,
      sub: `/${paid.premium.durationDays} days`,
      cap: SUBSCRIPTION_JOB_LIMITS.premium,
    },
  ] as const;

  return (
    <ContentPage
      title="Employer Pricing"
      subtitle="Choose a plan to post jobs and reach qualified candidates."
    >
      <div className="not-prose grid gap-6 md:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.key}
            className={`rounded-2xl border p-6 shadow-sm ${
              tier.key === "pro"
                ? "border-brand-light bg-brand-50 ring-2 ring-brand-light/30"
                : "border-slate-200 bg-white"
            }`}
          >
            <h2 className="text-lg font-bold text-slate-900">{tier.label}</h2>
            <p className="mt-2 text-3xl font-extrabold text-brand">
              {tier.amount}
              {tier.key !== "free" ? (
                <span className="text-sm font-normal text-slate-500"> {tier.sub}</span>
              ) : null}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {Number.isFinite(tier.cap)
                ? `Up to ${tier.cap} active jobs`
                : "Unlimited active jobs"}
            </p>
            <Link
              href="/register?role=employer"
              className="mt-6 block rounded-lg bg-brand-light py-2.5 text-center text-sm font-semibold text-white hover:bg-brand"
            >
              Get started
            </Link>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm">
        Already an employer?{" "}
        <Link href="/employer/subscription">Manage subscription</Link>
      </p>
    </ContentPage>
  );
}
