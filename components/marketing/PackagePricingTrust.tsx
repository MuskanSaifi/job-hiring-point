import { BadgeCheck, CreditCard, RefreshCw, Shield } from "lucide-react";
import { PACKAGE_PRICING_NOTES } from "@/lib/marketing-packages";

const ITEMS = [
  { icon: BadgeCheck, text: PACKAGE_PRICING_NOTES.published },
  { icon: CreditCard, text: PACKAGE_PRICING_NOTES.payment },
  { icon: Shield, text: PACKAGE_PRICING_NOTES.taxes },
  { icon: RefreshCw, text: PACKAGE_PRICING_NOTES.change },
] as const;

export function PackagePricingTrust({ tone = "brand" }: { tone?: "brand" | "emerald" }) {
  const iconWrap =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700"
      : "bg-brand-50 text-brand-light";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
        Pricing & validation
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-900">
        {PACKAGE_PRICING_NOTES.currency}
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {ITEMS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-3 text-sm leading-snug text-slate-600">
            <span
              className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${iconWrap}`}
            >
              <Icon className="size-4" />
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
