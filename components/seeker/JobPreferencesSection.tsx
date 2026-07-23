"use client";

import { useState } from "react";
import {
  PREFERRED_LOCATION_OPTIONS,
  SALARY_PRESETS,
  type JobPreferencesInput,
} from "@/lib/job-preferences-options";
import { ProfileMultiChipSelect } from "@/components/seeker/ProfileChipSelect";

type Props = {
  value: JobPreferencesInput;
  onChange: (next: JobPreferencesInput) => void;
};

/** Minimal job prefs — only what most users need. Rest stays in DB if already saved. */
export function JobPreferencesSection({ value, onChange }: Props) {
  const [open, setOpen] = useState(
    (value.preferredLocations?.length ?? 0) > 0 ||
      value.expectedSalaryMin != null ||
      value.expectedSalaryMax != null
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm text-slate-600 hover:border-brand-light hover:text-brand"
      >
        + Add job preferences <span className="text-slate-400">(optional — better matches)</span>
      </button>
    );
  }

  return (
    <div className="space-y-5">
      <ProfileMultiChipSelect
        label="Cities where you want a job"
        hint="Different from where you live — tap all that apply"
        selected={value.preferredLocations ?? []}
        onChange={(preferredLocations) => onChange({ ...value, preferredLocations })}
        options={[...PREFERRED_LOCATION_OPTIONS]}
        max={8}
        allowCustom
        customPlaceholder="Add city & Enter"
      />

      <div>
        <p className="text-sm font-semibold text-slate-800">Expected salary</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SALARY_PRESETS.slice(0, 6).map((preset) => {
            const active =
              value.expectedSalaryMin === preset.min &&
              (preset.max == null
                ? value.expectedSalaryMax == null
                : value.expectedSalaryMax === preset.max);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    expectedSalaryMin: active ? null : preset.min,
                    expectedSalaryMax: active ? null : preset.max,
                  })
                }
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-brand text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
