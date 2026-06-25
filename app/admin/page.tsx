"use client";

import { useEffect, useState } from "react";

type Analytics = {
  totalUsers: number;
  totalJobs: number;
  publishedJobs: number;
  totalApplications: number;
  usersByRole: Record<string, number>;
};

export default function AdminHomePage() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/analytics", { credentials: "include" });
      const j = await res.json();
      setData(j);
    })();
  }, []);

  if (!data) {
    return <p className="text-slate-500">Loading analytics…</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Admin overview</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ["Users", data.totalUsers],
            ["Jobs", data.totalJobs],
            ["Published jobs", data.publishedJobs],
            ["Applications", data.totalApplications],
          ] as const
        ).map(([label, val]) => (
          <div
            key={String(label)}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold">{val}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">Users by role</h2>
        <pre className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {JSON.stringify(data.usersByRole, null, 2)}
        </pre>
      </div>
    </div>
  );
}
