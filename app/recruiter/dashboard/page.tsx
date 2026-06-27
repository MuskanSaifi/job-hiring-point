"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Eye, FileText, Clock } from "lucide-react";
import { EmptyState, PageHeader, StatCard } from "@/components/dashboard/DashboardUI";

export default function RecruiterDashboardPage() {
  const [stats, setStats] = useState<Record<string, number | string> | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/recruiter/dashboard", { credentials: "include" });
      const data = await res.json();
      setStats(data);
    })();
  }, []);

  if (!stats) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <p className="text-sm text-slate-500">Loading dashboard…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Recruiter Dashboard"
        description="Overview of your job posts, applications, and hiring activity."
        action={
          <Link
            href="/recruiter/jobs/new"
            className="inline-flex rounded-xl bg-brand-light px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand"
          >
            Post a job
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total jobs" value={stats.jobCount ?? 0} icon={Briefcase} tone="brand" />
        <StatCard label="Published" value={stats.publishedJobs ?? 0} icon={FileText} tone="green" />
        <StatCard label="Pending review" value={stats.pendingJobs ?? 0} icon={Clock} tone="amber" />
        <StatCard
          label="Applications"
          value={stats.applicationsCount ?? 0}
          icon={FileText}
          tone="violet"
        />
        <StatCard label="Job views" value={stats.totalViews ?? 0} icon={Eye} tone="brand" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/recruiter/jobs"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
        >
          <p className="font-bold text-slate-900">Manage jobs</p>
          <p className="mt-1 text-sm text-slate-500">Edit, publish, or close your listings.</p>
        </Link>
        <Link
          href="/recruiter/candidates"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
        >
          <p className="font-bold text-slate-900">Browse candidates</p>
          <p className="mt-1 text-sm text-slate-500">Review applicants across all postings.</p>
        </Link>
      </div>

      {Number(stats.jobCount) === 0 ? (
        <EmptyState message="You have not posted any jobs yet. Create your first listing to start hiring." />
      ) : null}
    </div>
  );
}
