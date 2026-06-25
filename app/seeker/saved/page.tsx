"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SeekerSavedPage() {
  const [jobs, setJobs] = useState<{ _id: string; title: string; location: string }[]>(
    []
  );

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/seeker/saved-jobs", { credentials: "include" });
      const data = await res.json();
      setJobs(data.jobs || []);
    })();
  }, []);

  async function remove(id: string) {
    await fetch(`/api/seeker/saved-jobs/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    setJobs((j) => j.filter((x) => x._id !== id));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Saved jobs</h1>
      <ul className="mt-6 flex flex-col gap-3">
        {jobs.map((j) => (
          <li
            key={j._id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <Link href={`/jobs/${j._id}`} className="font-medium text-indigo-600">
              {j.title}
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">{j.location}</span>
              <button
                type="button"
                onClick={() => void remove(j._id)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      {jobs.length === 0 && (
        <p className="mt-8 text-slate-500">No saved jobs.</p>
      )}
    </div>
  );
}
