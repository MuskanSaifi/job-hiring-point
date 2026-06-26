import type { ReactNode } from "react";

export const FORM_CATEGORIES = [
  "Healthcare",
  "IT / Software",
  "Sales & Marketing",
  "Manufacturing",
  "Education",
  "Hospitality",
  "Finance & Banking",
  "Other",
] as const;

export const EXPERIENCE_OPTIONS = [
  "Fresher",
  "0–1 years",
  "1–3 years",
  "3–5 years",
  "5+ years",
] as const;

export const QUALIFICATION_OPTIONS = [
  "10th Pass",
  "12th Pass",
  "Diploma",
  "Graduate",
  "Post Graduate",
  "Other",
] as const;

export const VACANCY_OPTIONS = ["1", "2–5", "6–10", "10+"] as const;

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-light focus:ring-2 focus:ring-brand-light/15";

export const selectClass = `${inputClass} appearance-none`;

const labelClass = "mb-1 block text-xs font-semibold text-slate-600";

export function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </label>
      {children}
    </div>
  );
}
