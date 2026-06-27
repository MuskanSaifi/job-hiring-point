"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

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
    <div>
      <h1 className="text-2xl font-bold">Job moderation</h1>
      <ul className="mt-6 flex flex-col gap-3">
        {jobs.map((j) => (
          <li
            key={j._id}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="font-semibold">{j.title}</p>
            <p className="text-xs text-slate-500">
              {j.recruiterId?.email} · {j.status}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void moderate(j._id, "approve")}
                className="rounded bg-green-600 px-2 py-1 text-xs text-white"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  const note = window.prompt("Rejection note?");
                  void moderate(j._id, "reject", note || undefined);
                }}
                className="rounded bg-red-600 px-2 py-1 text-xs text-white"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => void moderate(j._id, "close")}
                className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600"
              >
                Close
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
