"use client";

import { useEffect, useState } from "react";

export default function EmployerDashboardPage() {
  const [stats, setStats] = useState<Record<string, number | string> | null>(
    null
  );

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/employer/dashboard", {
        credentials: "include",
      });
      const data = await res.json();
      setStats(data);
    })();
  }, []);

  if (!stats) {
    return <p className="text-slate-500">Loading…</p>;
  }

  const cards = [
    { label: "Total jobs", value: stats.jobCount },
    { label: "Published", value: stats.publishedJobs },
    { label: "Pending review", value: stats.pendingJobs },
    { label: "Applications", value: stats.applicationsCount },
    { label: "Job views", value: stats.totalViews },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Employer dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Overview of hiring activity.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-2 text-2xl font-bold text-indigo-600">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
