"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Briefcase, Building2 } from "lucide-react";

type Tab = "jobs" | "companies";

export function HeroSearch() {
  const [tab, setTab] = useState<Tab>("jobs");

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-slate-100/80 bg-white p-4 shadow-[0_8px_40px_-8px_rgba(0,140,161,0.18)] md:rounded-3xl md:p-5 lg:p-6">
        <div className="mb-5 flex gap-8 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setTab("jobs")}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              tab === "jobs"
                ? "border-brand-light text-brand-light"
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
                ? "border-brand-light text-brand-light"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Find Companies
          </button>
        </div>

        {tab === "jobs" ? (
          <div className="rounded-2xl border border-slate-100 bg-brand-50/50 p-5 sm:p-6">
            <div className="flex size-11 items-center justify-center rounded-xl bg-brand-light/15 text-brand-light">
              <Briefcase className="size-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Apply for a job</h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
              One profile — we match you to relevant openings. Fill the form with your
              skills, experience, and preferred role.
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
              <li>• Full name, mobile & city</li>
              <li>• Category, experience & qualification</li>
              <li>• Role you are looking for</li>
            </ul>
            <Link
              href="/apply"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-light px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand-light/20 transition hover:bg-brand"
            >
              Open application form
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5 sm:p-6">
            <div className="flex size-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <Building2 className="size-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Post a hiring requirement
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
              Tell us what you need — get a screened, consent-shared shortlist of
              matching candidates.
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
              <li>• Company & contact details</li>
              <li>• Role, category & location</li>
              <li>• Number of vacancies</li>
            </ul>
            <Link
              href="/hire"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition hover:bg-orange-600"
            >
              Open hiring form
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        <p className="mt-4 border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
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
  );
}
