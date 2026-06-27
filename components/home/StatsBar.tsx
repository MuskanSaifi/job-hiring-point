import { Briefcase, Building2, Clock, Headphones, Users } from "lucide-react";

const STATS = [
  { icon: Briefcase, value: "10K+", label: "Active Jobs" },
  { icon: Building2, value: "5K+", label: "Companies" },
  { icon: Users, value: "8K+", label: "Candidates" },
  { icon: Clock, value: "24/7", label: "Support" },
];

export function StatsBar() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-4 pt-8 md:pt-10">
      <div className="rounded-2xl border border-slate-100 bg-white px-4 py-5 shadow-[0_4px_24px_-4px_rgba(15,23,42,0.08)] md:px-8 md:py-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-0 md:divide-x md:divide-slate-100">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-2 sm:gap-3 md:justify-center md:px-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-light sm:size-12">
                <s.icon className="size-4 sm:size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold text-slate-900 sm:text-xl">{s.value}</p>
                <p className="text-xs text-slate-500 md:text-sm">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Inline mini stats under hero headline (image 2) */
export function HeroQuickStats() {
  const items = [
    { icon: Briefcase, label: "10K+ Jobs Available" },
    { icon: Building2, label: "500+ Companies Hiring" },
    { icon: Headphones, label: "24/7 Customer Support" },
  ];

  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-2.5 text-sm text-slate-600"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-light">
            <item.icon className="size-4" />
          </div>
          <span className="font-medium">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
