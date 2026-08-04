"use client";

import { Briefcase, Building2 } from "lucide-react";
import type { UserRole } from "@/types";

type Mode = "login" | "register";

const OPTIONS: Record<
  Mode,
  {
    role: UserRole;
    label: string;
    description: string;
    icon: typeof Briefcase;
  }[]
> = {
  login: [
    {
      role: "job_seeker",
      label: "Job Seeker",
      description: "Search jobs, apply & track applications",
      icon: Briefcase,
    },
    {
      role: "recruiter",
      label: "Recruiter",
      description: "Post jobs, review applicants & hire",
      icon: Building2,
    },
  ],
  register: [
    {
      role: "job_seeker",
      label: "Find a job",
      description: "Job seeker profile — skills, resume & apply",
      icon: Briefcase,
    },
    {
      role: "recruiter",
      label: "Hire talent",
      description: "Company profile — post jobs & hire",
      icon: Building2,
    },
  ],
};

export function RoleSelector({
  value,
  onChange,
  mode = "register",
}: {
  value: UserRole;
  onChange: (role: UserRole) => void;
  mode?: Mode;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {OPTIONS[mode].map((opt) => {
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
