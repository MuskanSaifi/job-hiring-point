import Link from "next/link";
import type { LucideIcon } from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  desc: string;
};

type MarketingLandingProps = {
  badge: string;
  title: string;
  subtitle: string;
  features: Feature[];
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  stats?: { value: string; label: string }[];
};

export function MarketingLanding({
  badge,
  title,
  subtitle,
  features,
  primaryCta,
  secondaryCta,
  stats,
}: MarketingLandingProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-brand-50/40">
      <div className="border-b border-brand-100 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-light">{badge}</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900 md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
            {subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={primaryCta.href}
              className="rounded-xl bg-brand-light px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-light/25 transition hover:bg-brand"
            >
              {primaryCta.label}
            </Link>
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className="rounded-xl border-2 border-brand-200 bg-white px-6 py-3 text-sm font-bold text-brand transition hover:border-brand-light hover:bg-brand-50"
              >
                {secondaryCta.label}
              </Link>
            ) : null}
          </div>
          {stats && stats.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-center"
                >
                  <p className="text-xl font-bold text-brand">{s.value}</p>
                  <p className="text-xs text-slate-600">{s.label}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <h2 className="text-2xl font-bold text-slate-900">Why use Job Hiring Point?</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-light">
                <f.icon className="size-6" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
