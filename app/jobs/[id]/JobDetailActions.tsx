"use client";

import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import { useState } from "react";

export function JobDetailActions({ jobId }: { jobId: string }) {
  const user = useAuthStore((s) => s.user);
  const [busy, setBusy] = useState(false);

  async function apply() {
    setBusy(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not apply");
        return;
      }
      toast.success("Application sent");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    try {
      const res = await fetch("/api/seeker/saved-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ jobId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save");
        return;
      }
      toast.success("Saved");
    } finally {
      setBusy(false);
    }
  }

  if (!user || user.role !== "job_seeker") {
    return (
      <p className="mt-6 text-sm text-slate-500">
        <a href="/login?role=seeker" className="text-indigo-600 hover:underline">
          Sign in as a job seeker
        </a>{" "}
        to apply or save this job.
      </p>
    );
  }

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => void apply()}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
      >
        Apply now
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => void save()}
        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
      >
        Save job
      </button>
    </div>
  );
}
