"use client";

import { Briefcase, GraduationCap, MapPin, Phone, Sparkles, Target } from "lucide-react";
import {
  formatSalaryRange,
  JOB_TYPE_OPTIONS,
  type JobPreferencesInput,
} from "@/lib/job-preferences-options";
import { formatLocation, type LocationParts } from "@/lib/profile-location";

type Props = {
  headline: string;
  phone: string;
  location: LocationParts;
  addressLine?: string;
  skills: string[];
  experienceYears: number | null;
  education: { degree: string; institution: string; year?: number }[];
  resumeFilename?: string;
  jobPreferences?: JobPreferencesInput;
  percent: number;
  preferencesPercent?: number;
  canApply: boolean;
};

export function ProfilePreviewCard({
  headline,
  phone,
  location,
  addressLine,
  skills,
  experienceYears,
  education,
  resumeFilename,
  jobPreferences,
  percent,
  preferencesPercent,
  canApply,
}: Props) {
  const loc = formatLocation(location);
  const edu = education.find((e) => e.degree && e.institution);
  const salary = formatSalaryRange(
    jobPreferences?.expectedSalaryMin,
    jobPreferences?.expectedSalaryMax
  );
  const jobTypeLabels = (jobPreferences?.preferredJobTypes ?? [])
    .map((v) => JOB_TYPE_OPTIONS.find((o) => o.value === v)?.label ?? v)
    .slice(0, 3);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-brand to-brand-dark px-5 py-6 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold">
            {(headline || "J").charAt(0).toUpperCase()}
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold">{percent}%</p>
            <p className="text-[11px] uppercase tracking-wide text-white/70">Complete</p>
          </div>
        </div>
        <p className="mt-4 text-lg font-bold leading-snug">
          {headline || "Your headline appears here"}
        </p>
        {canApply ? (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100">
            <Sparkles className="size-3" /> Ready to apply
          </span>
        ) : null}
      </div>

      <div className="space-y-3 p-5 text-sm">
        {loc ? (
          <Row icon={MapPin} label={addressLine?.trim() ? `${loc} · ${addressLine.trim()}` : loc} />
        ) : (
          <Row icon={MapPin} label="Add your address" muted />
        )}
        {phone ? (
          <Row icon={Phone} label={`+91 ${phone}`} />
        ) : (
          <Row icon={Phone} label="Add mobile number" muted />
        )}
        {experienceYears != null ? (
          <Row icon={Briefcase} label={`${experienceYears === 0 ? "Fresher" : `${experienceYears}+ years`} experience`} />
        ) : (
          <Row icon={Briefcase} label="Add experience" muted />
        )}
        {edu ? (
          <Row
            icon={GraduationCap}
            label={`${edu.degree} · ${edu.institution}${edu.year ? ` (${edu.year})` : ""}`}
          />
        ) : (
          <Row icon={GraduationCap} label="Add education" muted />
        )}

        <div className="pt-1">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Skills</p>
          {skills.length ? (
            <div className="flex flex-wrap gap-1.5">
              {skills.slice(0, 8).map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand"
                >
                  {s}
                </span>
              ))}
              {skills.length > 8 ? (
                <span className="text-xs text-slate-400">+{skills.length - 8} more</span>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Add skills recruiters search for</p>
          )}
        </div>

        {resumeFilename ? (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-100">
            Resume: <span className="font-semibold">{resumeFilename}</span>
          </p>
        ) : (
          <p className="rounded-lg border border-dashed border-amber-200 bg-amber-50/50 px-3 py-2 text-xs text-amber-800">
            Upload resume to boost profile score
          </p>
        )}

        {(jobPreferences?.preferredLocations?.length ||
          jobTypeLabels.length ||
          salary) ? (
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Target className="size-3.5" /> Job preferences
              {preferencesPercent != null ? (
                <span className="normal-case text-violet-600">· {preferencesPercent}%</span>
              ) : null}
            </p>
            {jobPreferences?.preferredLocations?.length ? (
              <p className="text-xs text-slate-600">
                Cities: {jobPreferences.preferredLocations.slice(0, 4).join(", ")}
              </p>
            ) : null}
            {jobTypeLabels.length ? (
              <p className="text-xs text-slate-600">Types: {jobTypeLabels.join(", ")}</p>
            ) : null}
            {salary ? <p className="text-xs text-slate-600">Salary: {salary}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  muted,
}: {
  icon: typeof MapPin;
  label: string;
  muted?: boolean;
}) {
  return (
    <div className={`flex items-start gap-2.5 ${muted ? "text-slate-400" : "text-slate-700"}`}>
      <Icon className="mt-0.5 size-4 shrink-0 text-brand-light" />
      <span className="min-w-0 break-words">{label}</span>
    </div>
  );
}
