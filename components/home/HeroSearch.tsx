"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Briefcase, Building2 } from "lucide-react";

type Tab = "jobs" | "companies";

export function HeroSearch() {
  const [tab, setTab] = useState<Tab>("jobs");

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-2xl border border-slate-100/90 bg-white shadow-[0_12px_48px_-12px_rgba(0,59,73,0.15)] md:rounded-3xl">
        {/* Segmented tabs */}
        <div className="border-b border-slate-100 bg-slate-50/60 px-3 py-3 sm:px-4 md:px-6">
          <div className="flex w-full rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-100 sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setTab("jobs")}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-none sm:px-4 sm:text-sm ${
                tab === "jobs"
                  ? "bg-brand-light text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Find Jobs
            </button>
            <button
              type="button"
              onClick={() => setTab("companies")}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-none sm:px-4 sm:text-sm ${
                tab === "companies"
                  ? "bg-brand-light text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Find Companies
            </button>
          </div>
        </div>

        <div className="p-4 md:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Job seeker card */}
            <div
              className={`group flex flex-col rounded-2xl border p-5 transition-all duration-300 sm:p-6 ${
                tab === "jobs"
                  ? "border-brand-200 bg-gradient-to-br from-brand-50 to-white shadow-md ring-1 ring-brand-100"
                  : "border-slate-100 bg-slate-50/60 opacity-75 md:opacity-60"
              } ${tab === "companies" ? "hidden md:flex" : "flex"}`}
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-brand-light/15 text-brand-light">
                <Briefcase className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Apply for a job</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                Fill your details — we match you to relevant openings.
              </p>
              <Link
                href="/apply"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-light transition group-hover:gap-2.5"
              >
                Open form
                <ArrowRight className="size-4" />
              </Link>
            </div>

            {/* Recruiter card */}
            <div
              className={`group flex flex-col rounded-2xl border p-5 transition-all duration-300 sm:p-6 ${
                tab === "companies"
                  ? "border-orange-200 bg-gradient-to-br from-orange-50 to-white shadow-md ring-1 ring-orange-100"
                  : "border-slate-100 bg-slate-50/60 opacity-75 md:opacity-60"
              } ${tab === "jobs" ? "hidden md:flex" : "flex"}`}
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Building2 className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Post a hiring requirement
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                Tell us what you need — get a screened shortlist.
              </p>
              <Link
                href="/hire"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 transition group-hover:gap-2.5"
              >
                Open form
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            Want to browse first?{" "}
            <Link href="/jobs" className="font-semibold text-brand-light hover:underline">
              Search all jobs
            </Link>
            {" · "}
            <Link href="/companies" className="font-semibold text-brand-light hover:underline">
              View companies
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
