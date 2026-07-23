"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { dashboardInput } from "@/components/dashboard/DashboardUI";
import { SKILL_GROUPS, SKILL_OPTIONS } from "@/lib/profile-form-options";

type MultiProps = {
  label: string;
  hint?: string;
  selected: string[];
  onChange: (skills: string[]) => void;
  max?: number;
  /** When set, use these chips instead of skill groups */
  options?: readonly string[];
  /** Stored values (same length as options). Defaults to options. */
  optionValues?: readonly string[];
  allowCustom?: boolean;
  customPlaceholder?: string;
  compact?: boolean;
};

function displayForValue(
  value: string,
  options?: readonly string[],
  optionValues?: readonly string[]
) {
  if (!options?.length) return value;
  const values = optionValues ?? options;
  const idx = values.indexOf(value);
  return idx >= 0 ? options[idx] : value;
}

export function ProfileMultiChipSelect({
  label,
  hint,
  selected,
  onChange,
  max = 12,
  options,
  optionValues,
  allowCustom,
  customPlaceholder = "Add custom & press Enter",
  compact,
}: MultiProps) {
  const [custom, setCustom] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string>("Technology");
  const useSkillGroups = !options?.length;
  const showCustomInput =
    useSkillGroups ? !compact || showCustom || selected.length > 0 : allowCustom;

  function toggle(raw: string) {
    const s = raw.trim();
    if (!s) return;
    if (selected.includes(s)) {
      onChange(selected.filter((x) => x !== s));
    } else if (selected.length < max) {
      onChange([...selected, s]);
    }
  }

  function toggleOption(index: number) {
    const values = optionValues ?? options!;
    toggle(values[index] ?? options![index]);
  }

  function addCustom() {
    const s = custom.trim();
    if (!s) return;
    if (selected.includes(s)) {
      setCustom("");
      return;
    }
    if (selected.length >= max) return;
    onChange([...selected, s]);
    setCustom("");
  }

  const groupSkills = SKILL_GROUPS[activeGroup] ?? SKILL_OPTIONS;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
            selected.length >= max ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"
          }`}
        >
          {selected.length}/{max}
        </span>
      </div>

      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2 rounded-xl border border-brand-100 bg-brand-50/40 p-3">
          {selected.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand shadow-sm ring-1 ring-brand-100 hover:bg-red-50 hover:text-red-600 hover:ring-red-100"
            >
              {displayForValue(s, options, optionValues)}
              <span aria-hidden>×</span>
            </button>
          ))}
        </div>
      ) : null}

      {useSkillGroups ? (
        <>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(SKILL_GROUPS).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setActiveGroup(g)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeGroup === g
                    ? "bg-brand text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {groupSkills.map((opt) => {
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
        </>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options!.map((opt, i) => {
            const stored = (optionValues ?? options)![i] ?? opt;
            const on = selected.includes(stored);
            const disabled = !on && selected.length >= max;
            return (
              <button
                key={stored}
                type="button"
                disabled={disabled}
                onClick={() => toggleOption(i)}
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
      )}

      {(useSkillGroups || allowCustom) && showCustomInput ? (
        <div className="flex gap-2">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder={useSkillGroups ? "Add your own skill & press Enter" : customPlaceholder}
            className={dashboardInput.replace("mt-1", "mt-0")}
          />
          <button
            type="button"
            onClick={addCustom}
            disabled={!custom.trim() || selected.length >= max}
            className="flex shrink-0 items-center gap-1 rounded-lg bg-brand-50 px-3 text-xs font-bold text-brand hover:bg-brand-100 disabled:opacity-40"
          >
            <Plus className="size-4" /> Add
          </button>
        </div>
      ) : useSkillGroups && compact ? (
        <button
          type="button"
          onClick={() => setShowCustom(true)}
          className="text-xs font-semibold text-brand hover:underline"
        >
          + Add custom skill
        </button>
      ) : null}
    </div>
  );
}

type Props = {
  label: string;
  hint?: string;
  options: readonly string[];
  /** Stored values when different from display labels */
  optionValues?: readonly string[];
  value: string;
  onChange: (value: string) => void;
  allowCustom?: boolean;
  customPlaceholder?: string;
};

export function ProfileChipSelect({
  label,
  hint,
  options,
  optionValues,
  value,
  onChange,
  allowCustom,
  customPlaceholder = "Type your own…",
}: Props) {
  const values = optionValues ?? options;
  const presetValues = new Set(values);
  const isPreset = !!value && presetValues.has(value);
  const otherActive = allowCustom && !isPreset;
  const displayValue = isPreset
    ? options[values.indexOf(value)] ?? value
    : value;

  function selectAt(index: number) {
    onChange(values[index] ?? options[index]);
  }

  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt, i) => {
          const stored = values[i] ?? opt;
          const on = value === stored;
          return (
            <button
              key={stored}
              type="button"
              onClick={() => selectAt(i)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                on
                  ? "border-brand bg-brand text-white shadow-md ring-2 ring-brand/20"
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
          value={isPreset ? "" : displayValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={customPlaceholder}
          className={dashboardInput.replace("mt-1", "mt-0")}
        />
      ) : null}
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
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {options.map((opt) => {
          const on = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                on
                  ? "border-brand bg-brand text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-light hover:bg-brand-50"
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

type YearChipProps = {
  label?: string;
  years: number[];
  value?: number;
  onChange: (year: number | undefined) => void;
};

export function ProfileYearChipSelect({ label, years, value, onChange }: YearChipProps) {
  return (
    <div className="space-y-2">
      {label ? <p className="text-sm font-semibold text-slate-800">{label}</p> : null}
      <div className="flex flex-wrap gap-2">
        {years.map((y) => {
          const on = value === y;
          return (
            <button
              key={y}
              type="button"
              onClick={() => onChange(on ? undefined : y)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                on
                  ? "border-brand bg-brand text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-light"
              }`}
            >
              {y}
            </button>
          );
        })}
      </div>
    </div>
  );
}
