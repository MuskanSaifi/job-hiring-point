"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SeekerApplicationsPage() {
  const [applications, setApplications] = useState<
    {
      _id: string;
      status: string;
      jobId?: {
        _id: string;
        title?: string;
        location?: string;
        recruiterId?: string | { _id: string };
      };
    }[]
  >([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/seeker/applications", {
        credentials: "include",
      });
      const data = await res.json();
      setApplications(data.applications || []);
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Applications</h1>
      <ul className="mt-6 flex flex-col gap-3">
        {applications.map((a) => (
          <li
            key={a._id}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Link
                  href={`/jobs/${a.jobId?._id}`}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  {a.jobId?.title}
                </Link>
                <p className="text-sm text-slate-500">{a.jobId?.location}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize dark:bg-slate-800">
                {a.status.replace("_", " ")}
              </span>
            </div>
            {a.jobId?._id ? (() => {
              const rid = a.jobId.recruiterId;
              const recruiterId =
                typeof rid === "string" ? rid : rid?._id;
              if (!recruiterId) return null;
              return (
                <Link
                  href={`/seeker/messages/${a.jobId._id}/${recruiterId}`}
                  className="mt-3 inline-flex text-sm font-semibold text-brand-light hover:underline"
                >
                  Message recruiter
                </Link>
              );
            })() : null}
          </li>
        ))}
      </ul>
      {applications.length === 0 && (
        <p className="mt-8 text-slate-500">No applications yet.</p>
      )}
    </div>
  );
}
