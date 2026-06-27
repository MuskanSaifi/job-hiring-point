"use client";

import { useEffect, useState } from "react";
import { Briefcase, FileText, Users, UserCheck } from "lucide-react";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/DashboardUI";

type Analytics = {
  totalUsers: number;
  totalJobs: number;
  publishedJobs: number;
  totalApplications: number;
  usersByRole: Record<string, number>;
};

const ROLE_LABELS: Record<string, string> = {
  job_seeker: "Job seekers",
  recruiter: "Recruiters",
  admin: "Admins",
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
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <p className="text-sm text-slate-500">Loading analytics…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Platform overview — users, jobs, and applications at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={data.totalUsers} icon={Users} tone="brand" />
        <StatCard label="Total jobs" value={data.totalJobs} icon={Briefcase} tone="violet" />
        <StatCard label="Published jobs" value={data.publishedJobs} icon={FileText} tone="green" />
        <StatCard
          label="Applications"
          value={data.totalApplications}
          icon={UserCheck}
          tone="amber"
        />
      </div>

      <Panel title="Users by role">
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.entries(data.usersByRole).map(([role, count]) => (
            <div
              key={role}
              className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-4 text-center"
            >
              <p className="text-2xl font-bold text-slate-900">{count}</p>
              <p className="mt-1 text-sm text-slate-500">
                {ROLE_LABELS[role] ?? role}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
