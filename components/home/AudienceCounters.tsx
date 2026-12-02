import { Briefcase, Users } from "lucide-react";
import { formatStat } from "@/lib/public-stats";

function CounterCard({
  icon: Icon,
  real,
  label,
}: {
  icon: typeof Users;
  real: number;
  label: string;
}) {
  const total = formatStat(real);

  return (
    <div className="flex items-center gap-2 rounded-2xl border border-white/80 bg-white/95 px-2.5 py-2 shadow-lg shadow-slate-900/10 backdrop-blur-sm">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-light">
        <Icon className="size-4" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-extrabold tabular-nums leading-none text-slate-900">
          {total}
        </p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
      </div>
    </div>
  );
}

export function AudienceCounters({
  jobSeekerCount,
  recruiterCount,
}: {
  jobSeekerCount: number;
  recruiterCount: number;
}) {
  return (
    <div className="absolute right-2 top-2 z-30 flex max-w-[calc(100%-9.5rem)] flex-wrap justify-end gap-2 sm:right-3 sm:top-3">
      <CounterCard icon={Users} real={jobSeekerCount} label="Job Seekers" />
      <CounterCard icon={Briefcase} real={recruiterCount} label="Recruiters" />
    </div>
  );
}
