"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { appPrompt } from "@/components/ui/AppAlert";
import {
  adminBtnDanger,
  adminBtnGhost,
  adminBtnSuccess,
  adminCard,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/dashboard/DashboardUI";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<
    {
      _id: string;
      title: string;
      status: string;
      recruiterId?: { email?: string };
    }[]
  >([]);

  async function load() {
    const res = await fetch("/api/admin/jobs", { credentials: "include" });
    const data = await res.json();
    setJobs(data.jobs || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function moderate(
    id: string,
    action: "approve" | "reject" | "close",
    note?: string
  ) {
    const res = await fetch(`/api/admin/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action, moderationNote: note }),
    });
    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error || "Failed");
      return;
    }
    toast.success("Updated");
    void load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job moderation"
        description="Review, approve, or reject job posts from recruiters."
      />

      {jobs.length === 0 ? (
        <EmptyState message="No jobs to moderate right now." />
      ) : (
        <ul className="flex flex-col gap-3">
          {jobs.map((j) => (
            <li key={j._id} className={adminCard}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{j.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{j.recruiterId?.email}</p>
                </div>
                <StatusBadge status={j.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void moderate(j._id, "approve")}
                  className={adminBtnSuccess}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void (async () => {
                      const note = await appPrompt(
                        "Reject job",
                        "Add a rejection note for the recruiter (optional)."
                      );
                      if (note === null) return;
                      void moderate(j._id, "reject", note || undefined);
                    })();
                  }}
                  className={adminBtnDanger}
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => void moderate(j._id, "close")}
                  className={adminBtnGhost}
                >
                  Close
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
