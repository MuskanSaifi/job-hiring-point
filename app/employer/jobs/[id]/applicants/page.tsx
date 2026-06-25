"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";

const statuses = [
  "applied",
  "shortlisted",
  "rejected",
  "interview_scheduled",
] as const;

export default function ApplicantsPage() {
  const params = useParams();
  const jobId = params.id as string;
  const [rows, setRows] = useState<
    {
      _id: string;
      status: string;
      seekerId?: { name?: string; email?: string };
    }[]
  >([]);

  async function load() {
    const res = await fetch(`/api/employer/jobs/${jobId}/applicants`, {
      credentials: "include",
    });
    const data = await res.json();
    setRows(data.applications || []);
  }

  useEffect(() => {
    void load();
  }, [jobId]);

  async function updateStatus(
    applicationId: string,
    status: (typeof statuses)[number],
    interviewAt?: string
  ) {
    const res = await fetch(`/api/employer/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        status,
        ...(status === "interview_scheduled" && interviewAt
          ? { interviewAt }
          : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed");
      return;
    }
    toast.success("Updated");
    void load();
  }

  return (
    <div>
      <p className="text-sm text-indigo-600">
        <Link href="/employer/jobs">← Jobs</Link>
      </p>
      <h1 className="mt-2 text-2xl font-bold">Applicants</h1>
      <ul className="mt-6 flex flex-col gap-4">
        {rows.map((r) => (
          <li
            key={r._id}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="font-semibold">{r.seekerId?.name}</p>
            <p className="text-sm text-slate-500">{r.seekerId?.email}</p>
            <p className="mt-2 text-xs uppercase text-slate-400">{r.status}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {statuses.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    if (s === "interview_scheduled") {
                      const when = window.prompt(
                        "Interview ISO date/time (e.g. 2026-06-01T15:00:00)"
                      );
                      if (!when) return;
                      void updateStatus(r._id, s, when);
                    } else {
                      void updateStatus(r._id, s);
                    }
                  }}
                  className="rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700"
                >
                  {s.replace("_", " ")}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && (
        <p className="mt-8 text-slate-500">No applicants yet.</p>
      )}
    </div>
  );
}
