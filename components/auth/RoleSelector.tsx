"use client";

import { Briefcase, Building2 } from "lucide-react";
import type { UserRole } from "@/types";

const OPTIONS: {
  role: UserRole;
  label: string;
  description: string;
  icon: typeof Briefcase;
}[] = [
  {
    role: "job_seeker",
    label: "Job Seeker",
    description: "I want to find and apply for jobs",
    icon: Briefcase,
  },
  {
    role: "recruiter",
    label: "Recruiter",
    description: "I want to hire talent for my company",
    icon: Building2,
  },
];

export function RoleSelector({
  value,
  onChange,
}: {
  value: UserRole;
  onChange: (role: UserRole) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const selected = value === opt.role;
        return (
          <button
            key={opt.role}
            type="button"
            onClick={() => onChange(opt.role)}
            className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
              selected
                ? "border-brand-light bg-brand-50/80 shadow-sm ring-1 ring-brand-light/20"
                : "border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50"
            }`}
          >
            <div
              className={`flex size-10 items-center justify-center rounded-xl ${
                selected ? "bg-brand-light text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              <Icon className="size-5" />
            </div>
            <span className="mt-3 text-sm font-bold text-slate-900">{opt.label}</span>
            <span className="mt-1 text-xs leading-snug text-slate-500">{opt.description}</span>
          </button>
        );
      })}
    </div>
  );
}
