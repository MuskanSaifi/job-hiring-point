import Link from "next/link";
import { Briefcase, MapPin, IndianRupee, Star } from "lucide-react";

type Job = {
  _id: string;
  title: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  experienceMinYears: number;
  isFeatured?: boolean;
  requiredSkills?: string[];
  companyId?: { name?: string; industry?: string };
};

function formatSalary(n: number) {
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  return n.toLocaleString("en-IN");
}

export function JobListCard({ job }: { job: Job }) {
  const skills = (job.requiredSkills || []).slice(0, 4);

  return (
    <li>
      <Link
        href={`/jobs/${job._id}`}
        className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-blue-700 hover:underline">
              {job.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {job.companyId?.name ?? "Company"}
              {job.isFeatured && (
                <span className="ml-2 inline-flex items-center gap-0.5 text-xs font-normal text-amber-600">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  Featured
                </span>
              )}
            </p>
          </div>
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-sm font-bold text-blue-600">
            {(job.companyId?.name ?? "C").charAt(0)}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Briefcase className="size-3.5 text-slate-400" />
            {job.experienceMinYears === 0
              ? "Fresher"
              : `${job.experienceMinYears}+ Yrs`}
          </span>
          <span className="inline-flex items-center gap-1">
            <IndianRupee className="size-3.5 text-slate-400" />
            {formatSalary(job.salaryMin)} – {formatSalary(job.salaryMax)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5 text-slate-400" />
            {job.location}
          </span>
        </div>

        {skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {skills.map((s) => (
              <span
                key={s}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </Link>
    </li>
  );
}
