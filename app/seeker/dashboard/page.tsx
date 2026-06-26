"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Bookmark, FileText } from "lucide-react";
import { EmptyState, PageHeader, Panel, StatCard } from "@/components/dashboard/DashboardUI";

type Application = {
  _id: string;
  status: string;
  jobId?: { title?: string; _id?: string };
};

type SavedJob = { _id: string; title: string };

export default function SeekerDashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [saved, setSaved] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, s] = await Promise.all([
          fetch("/api/seeker/applications", { credentials: "include" }).then((r) =>
            r.json()
          ),
          fetch("/api/seeker/saved-jobs", { credentials: "include" }).then((r) =>
            r.json()
          ),
        ]);
        setApplications(a.applications || []);
        setSaved(s.jobs || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statusColors: Record<string, string> = {
    applied: "bg-slate-100 text-slate-700",
    shortlisted: "bg-green-100 text-green-700",
    interview_scheduled: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    hired: "bg-brand-100 text-brand",
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Job Seeker Dashboard"
        description="Track applications, saved jobs, and next steps in your job search."
        action={
          <Link
            href="/jobs"
            className="inline-flex rounded-xl bg-brand-light px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand"
          >
            Browse jobs
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Applications"
          value={applications.length}
          icon={FileText}
          tone="brand"
        />
        <StatCard
          label="Saved jobs"
          value={saved.length}
          icon={Bookmark}
          tone="violet"
        />
        <StatCard
          label="Shortlisted"
          value={applications.filter((a) => a.status === "shortlisted").length}
          icon={Briefcase}
          tone="green"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Recent applications"
          action={
            <Link href="/seeker/applications" className="text-sm font-semibold text-brand-light hover:underline">
              View all
            </Link>
          }
        >
          {loading ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : applications.length === 0 ? (
            <EmptyState message="No applications yet. Browse jobs and apply to get started." />
          ) : (
            <ul className="space-y-2">
              {applications.slice(0, 5).map((app) => (
                <li
                  key={app._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3"
                >
                  <span className="text-sm font-medium text-slate-800">
                    {app.jobId?.title ?? "Job"}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColors[app.status] ?? "bg-slate-100 text-slate-600"}`}
                  >
                    {app.status.replace(/_/g, " ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Saved jobs"
          action={
            <Link href="/seeker/saved" className="text-sm font-semibold text-brand-light hover:underline">
              View all
            </Link>
          }
        >
          {loading ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : saved.length === 0 ? (
            <EmptyState message="No saved jobs yet. Save roles you like from the jobs page." />
          ) : (
            <ul className="space-y-2">
              {saved.slice(0, 5).map((j) => (
                <li key={j._id}>
                  <Link
                    href={`/jobs/${j._id}`}
                    className="block rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-brand-200 hover:bg-white"
                  >
                    {j.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
