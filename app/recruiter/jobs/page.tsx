"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Job = {
  _id: string;
  title: string;
  location: string;
  status: string;
  salaryMin: number;
  salaryMax: number;
};

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/recruiter/jobs", { credentials: "include" });
      const data = await res.json();
      setJobs(data.jobs || []);
    })();
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Your jobs</h1>
        <Link
          href="/recruiter/jobs/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          New job
        </Link>
      </div>
      <ul className="mt-6 flex flex-col gap-3">
        {jobs.map((j) => (
          <li
            key={j._id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <p className="font-semibold">{j.title}</p>
              <p className="text-sm text-slate-500">
                {j.location} · {j.status}
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <Link
                href={`/recruiter/jobs/${j._id}/edit`}
                className="text-indigo-600 hover:underline"
              >
                Edit
              </Link>
              <Link
                href={`/recruiter/jobs/${j._id}/applicants`}
                className="text-indigo-600 hover:underline"
              >
                Applicants
              </Link>
            </div>
          </li>
        ))}
      </ul>
      {jobs.length === 0 && (
        <p className="mt-8 text-slate-500">No jobs yet. Create your company first.</p>
      )}
    </div>
  );
}
