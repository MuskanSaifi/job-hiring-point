"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SeekerDashboardPage() {
  const [applications, setApplications] = useState<unknown[]>([]);
  const [saved, setSaved] = useState<unknown[]>([]);

  useEffect(() => {
    (async () => {
      const [a, s] = await Promise.all([
        fetch("/api/seeker/applications", { credentials: "include" }).then(
          (r) => r.json()
        ),
        fetch("/api/seeker/saved-jobs", { credentials: "include" }).then(
          (r) => r.json()
        ),
      ]);
      setApplications(a.applications || []);
      setSaved(s.jobs || []);
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">
        Recent applications and saved roles.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Recent applications</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {(applications as { _id: string; status: string; jobId?: { title?: string } }[])
            .slice(0, 5)
            .map((app) => (
              <li
                key={app._id}
                className="flex justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <span>{app.jobId?.title ?? "Job"}</span>
                <span className="text-slate-500">{app.status}</span>
              </li>
            ))}
        </ul>
        <Link
          href="/seeker/applications"
          className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
        >
          View all
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Saved jobs</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {(saved as { _id: string; title: string }[]).slice(0, 5).map((j) => (
            <li key={j._id}>
              <Link
                href={`/jobs/${j._id}`}
                className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
              >
                {j.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/seeker/saved"
          className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
        >
          View all
        </Link>
      </section>
    </div>
  );
}
