"use client";

import { dashboardInput } from "@/components/dashboard/DashboardUI";

type Props = {
  label: string;
  hint?: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  allowCustom?: boolean;
  customPlaceholder?: string;
};

export function ProfileChipSelect({
  label,
  hint,
  options,
  value,
  onChange,
  allowCustom,
  customPlaceholder = "Type your own…",
}: Props) {
  const isPreset = !!value && options.includes(value as (typeof options)[number]);
  const otherActive = allowCustom && !isPreset;

  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                on
                  ? "border-brand bg-brand text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-light hover:text-brand"
              }`}
            >
              {opt}
            </button>
          );
        })}
        {allowCustom ? (
          <button
            type="button"
            onClick={() => onChange(isPreset ? "" : value)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              otherActive
                ? "border-brand bg-brand text-white"
                : "border-dashed border-slate-300 bg-slate-50 text-slate-600 hover:border-brand-light"
            }`}
          >
            Other
          </button>
        ) : null}
      </div>
      {otherActive ? (
        <input
          value={isPreset ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={customPlaceholder}
          className={dashboardInput.replace("mt-1", "mt-0")}
        />
      ) : null}
    </div>
  );
}

type MultiProps = {
  label: string;
  hint?: string;
  options: readonly string[];
  selected: string[];
  onChange: (skills: string[]) => void;
  max?: number;
};

export function ProfileMultiChipSelect({
  label,
  hint,
  options,
  selected,
  onChange,
  max = 10,
}: MultiProps) {
  function toggle(skill: string) {
    if (selected.includes(skill)) {
      onChange(selected.filter((s) => s !== skill));
    } else if (selected.length < max) {
      onChange([...selected, skill]);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
        </div>
        <span className="text-xs font-semibold text-slate-400">
          {selected.length}/{max}
        </span>
      </div>
      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selected.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand ring-1 ring-brand-100"
            >
              {s}
              <span aria-hidden className="text-brand-light">
                ×
              </span>
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = selected.includes(opt);
          const disabled = !on && selected.length >= max;
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => toggle(opt)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                on
                  ? "border-brand bg-brand text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-light"
              }`}
            >
              {on ? "✓ " : ""}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type NumberChipProps = {
  label: string;
  hint?: string;
  options: readonly { label: string; value: number }[];
  value: number | null;
  onChange: (value: number) => void;
};

export function ProfileNumberChipSelect({
  label,
  hint,
  options,
  value,
  onChange,
}: NumberChipProps) {
  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`min-w-[4.5rem] rounded-xl border px-4 py-2 text-sm font-bold transition ${
                on
                  ? "border-brand bg-brand text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-light"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
