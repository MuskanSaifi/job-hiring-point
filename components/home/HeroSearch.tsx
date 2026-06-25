"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, MapPin, ChevronDown } from "lucide-react";

const POPULAR = [
  "Software Developer",
  "Marketing",
  "Data Analyst",
  "UI/UX Designer",
  "Sales",
  "HR",
];

type Tab = "jobs" | "companies";

export function HeroSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("jobs");
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");

  function search(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (tab === "companies" && q.trim()) {
      sp.set("q", q.trim());
      if (location.trim()) sp.set("location", location.trim());
      router.push(`/jobs?${sp.toString()}`);
      return;
    }
    if (q.trim()) sp.set("q", q.trim());
    if (location.trim()) sp.set("location", location.trim());
    if (experience) sp.set("experience", experience);
    router.push(`/jobs?${sp.toString()}`);
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-slate-100/80 bg-white p-4 shadow-[0_8px_40px_-8px_rgba(0,140,161,0.18)] md:rounded-3xl md:p-5 lg:p-6">
        <div className="mb-4 flex gap-8 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setTab("jobs")}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              tab === "jobs"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Find Jobs
          </button>
          <button
            type="button"
            onClick={() => setTab("companies")}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              tab === "companies"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Find Companies
          </button>
        </div>

        <form onSubmit={search}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:divide-x lg:divide-slate-200">
            <div className="relative min-w-0 flex-[1.3] lg:pr-3">
              <label className="sr-only">Job title, keywords or company</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={
                  tab === "jobs"
                    ? "Job title, keywords or company"
                    : "Company name or industry"
                }
                className={`${inputClass} pl-11 pr-4`}
              />
            </div>

            {tab === "jobs" ? (
              <>
                <div className="relative min-w-0 flex-1 lg:px-3">
                  <label className="sr-only">Enter location</label>
                  <MapPin className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" />
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter location"
                    className={`${inputClass} pl-11 pr-4`}
                  />
                </div>
                <div className="relative min-w-0 flex-1 lg:px-3">
                  <label className="sr-only">Select experience</label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className={`${inputClass} appearance-none px-4 pr-10 text-slate-600`}
                  >
                    <option value="">Select experience</option>
                    {[0, 1, 2, 3, 5, 8, 12].map((y) => (
                      <option key={y} value={y}>
                        {y === 0 ? "Fresher" : `${y}+ years`}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                </div>
              </>
            ) : (
              <div className="relative min-w-0 flex-[1.2]">
                <label className="sr-only">Location</label>
                <MapPin className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter location"
                  className={`${inputClass} pl-11 pr-4`}
                />
              </div>
            )}

            <button
              type="submit"
              className="shrink-0 rounded-xl bg-brand-light px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-brand-light/20 transition hover:bg-brand lg:ml-3 lg:min-w-[150px] lg:self-center"
            >
              {tab === "jobs" ? "Search Jobs" : "Search"}
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-semibold text-slate-700">
            Popular Searches:
          </span>
          {POPULAR.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setQ(p);
                router.push(`/jobs?q=${encodeURIComponent(p)}`);
              }}
              className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-100"
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => router.push("/jobs")}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            View all
          </button>
        </div>
      </div>
    </div>
  );
}
