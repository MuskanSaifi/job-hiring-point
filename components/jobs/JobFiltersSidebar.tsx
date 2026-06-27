"use client";

import { useState } from "react";
import { ChevronDown, Search, MapPin, IndianRupee } from "lucide-react";

type CatOption = { _id: string; name: string; slug: string };

export type JobFilters = {
  q: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  experience: string;
  category: string;
  skills: string;
  jobType: string;
};

const LOCATIONS = [
  "Delhi",
  "Mumbai",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Remote",
];

type SectionKey = "keywords" | "location" | "category" | "experience" | "salary" | "jobType" | "skills";

function countApplied(filters: JobFilters) {
  return [
    filters.q,
    filters.location,
    filters.category,
    filters.salaryMin,
    filters.salaryMax,
    filters.experience,
    filters.skills,
    filters.jobType,
  ].filter(Boolean).length;
}

const JOB_TYPES = [
  { value: "full_time", label: "Full time" },
  { value: "part_time", label: "Part time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "remote", label: "Remote" },
];

function FilterSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-slate-100 py-4 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-sm font-semibold text-slate-800">{title}</span>
        <ChevronDown
          className={`size-4 text-slate-400 transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

export function JobFiltersSidebar({
  filters,
  categories,
  onChange,
  onClear,
}: {
  filters: JobFilters;
  categories: CatOption[];
  onChange: (patch: Partial<JobFilters>) => void;
  onClear: () => void;
}) {
  const applied = countApplied(filters);
  const [open, setOpen] = useState<Record<SectionKey, boolean>>({
    keywords: true,
    location: true,
    category: true,
    experience: true,
    salary: false,
    jobType: true,
    skills: false,
  });
  const [showAllCats, setShowAllCats] = useState(false);

  const visibleCats = showAllCats ? categories : categories.slice(0, 6);

  function toggle(key: SectionKey) {
    setOpen((s) => ({ ...s, [key]: !s[key] }));
  }

  return (
    <aside className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <h2 className="text-base font-bold text-slate-900">All Filters</h2>
        {applied > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Applied ({applied}) · Clear
          </button>
        )}
      </div>

      <div className="px-4">
        <FilterSection
          title="Keywords"
          open={open.keywords}
          onToggle={() => toggle("keywords")}
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Job title, skills..."
              value={filters.q}
              onChange={(e) => onChange({ q: e.target.value })}
              className={`${inputClass} pl-9`}
            />
          </div>
        </FilterSection>

        <FilterSection
          title="Location"
          open={open.location}
          onToggle={() => toggle("location")}
        >
          <div className="relative mb-3">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="City or state"
              value={filters.location}
              onChange={(e) => onChange({ location: e.target.value })}
              className={`${inputClass} pl-9`}
            />
          </div>
          <div className="flex flex-col gap-2">
            {LOCATIONS.map((loc) => (
              <label
                key={loc}
                className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
              >
                <input
                  type="checkbox"
                  checked={filters.location.toLowerCase() === loc.toLowerCase()}
                  onChange={() =>
                    onChange({
                      location:
                        filters.location.toLowerCase() === loc.toLowerCase()
                          ? ""
                          : loc,
                    })
                  }
                  className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                {loc}
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Category"
          open={open.category}
          onToggle={() => toggle("category")}
        >
          <div className="flex flex-col gap-2">
            {visibleCats.map((c) => (
              <label
                key={c._id}
                className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
              >
                <input
                  type="checkbox"
                  checked={filters.category === c.slug}
                  onChange={() =>
                    onChange({
                      category: filters.category === c.slug ? "" : c.slug,
                    })
                  }
                  className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="line-clamp-1">{c.name}</span>
              </label>
            ))}
          </div>
          {categories.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllCats((v) => !v)}
              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              {showAllCats ? "View less" : "View more"}
            </button>
          )}
        </FilterSection>

        <FilterSection
          title="Job type"
          open={open.jobType}
          onToggle={() => toggle("jobType")}
        >
          <div className="flex flex-col gap-2">
            {JOB_TYPES.map((t) => (
              <label
                key={t.value}
                className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
              >
                <input
                  type="radio"
                  name="jobType"
                  checked={filters.jobType === t.value}
                  onChange={() =>
                    onChange({
                      jobType: filters.jobType === t.value ? "" : t.value,
                    })
                  }
                  className="size-4 border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                {t.label}
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Skills"
          open={open.skills}
          onToggle={() => toggle("skills")}
        >
          <input
            placeholder="e.g. React, Python"
            value={filters.skills}
            onChange={(e) => onChange({ skills: e.target.value })}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-500">Comma-separated</p>
        </FilterSection>

        <FilterSection
          title="Experience"
          open={open.experience}
          onToggle={() => toggle("experience")}
        >
          <div className="px-1">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>0 Yrs</span>
              <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                {filters.experience || "0"}
              </span>
              <span>30 Yrs</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              value={filters.experience || "0"}
              onChange={(e) => onChange({ experience: e.target.value })}
              className="h-1.5 w-full cursor-pointer accent-blue-600"
            />
            <p className="mt-2 text-xs text-slate-500">
              Max experience required for role
            </p>
          </div>
        </FilterSection>

        <FilterSection
          title="Salary (annual)"
          open={open.salary}
          onToggle={() => toggle("salary")}
        >
          <div className="grid gap-3">
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                placeholder="Min salary"
                value={filters.salaryMin}
                onChange={(e) => onChange({ salaryMin: e.target.value })}
                className={`${inputClass} pl-9`}
              />
            </div>
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                placeholder="Max salary"
                value={filters.salaryMax}
                onChange={(e) => onChange({ salaryMax: e.target.value })}
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>
        </FilterSection>
      </div>
    </aside>
  );
}
