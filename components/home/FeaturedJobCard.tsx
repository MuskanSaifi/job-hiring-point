"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import type { HomeJob } from "./HomeView";

function formatLpa(min: number, max: number) {
  const lo = (min / 100_000).toFixed(0);
  const hi = (max / 100_000).toFixed(0);
  return `₹ ${lo} – ${hi} LPA`;
}

export function FeaturedJobCard({ job }: { job: HomeJob }) {
  const user = useAuthStore((s) => s.user);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "job_seeker") return;
    (async () => {
      const res = await fetch("/api/seeker/saved-jobs/ids", { credentials: "include" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.jobIds)) {
        setSaved(data.jobIds.includes(job._id));
      }
    })();
  }, [user, job._id]);

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user || user.role !== "job_seeker") {
      toast.error("Sign in as a job seeker to save jobs");
      return;
    }
    setBusy(true);
    try {
      if (saved) {
        await fetch(`/api/seeker/saved-jobs/${job._id}`, {
          method: "DELETE",
          credentials: "include",
        });
        setSaved(false);
        toast.success("Removed from saved");
      } else {
        const res = await fetch("/api/seeker/saved-jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ jobId: job._id }),
        });
        if (!res.ok) {
          const d = await res.json();
          toast.error(d.error || "Could not save");
          return;
        }
        setSaved(true);
        toast.success("Job saved");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Link
      href={`/jobs/${job._id}`}
      className="group relative flex w-[min(85vw,280px)] max-w-[300px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg sm:w-[280px] sm:p-5"
    >
      <button
        type="button"
        disabled={busy}
        onClick={toggleSave}
        className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
        aria-label="Save job"
      >
        <Heart
          className={`size-5 ${saved ? "fill-red-500 text-red-500" : ""}`}
        />
      </button>

      <div className="flex items-center gap-2.5 pr-8">
        <div className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-light ring-1 ring-brand-100">
          {(job.companyId?.name || "Co").slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-600">
            {job.companyId?.name ?? "Company"}
          </p>
          {job.isFeatured && (
            <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-600">
              Featured
            </span>
          )}
        </div>
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-brand-light">
        {job.title}
      </h3>
      <p className="mt-1 text-sm text-slate-500">{job.location}</p>
      <p className="mt-2 text-sm font-semibold text-slate-800">
        {formatLpa(job.salaryMin, job.salaryMax)}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand">
          {(job.jobType || "full_time").replace(/_/g, " ")}
        </span>
        {job.requiredSkills?.slice(0, 2).map((s) => (
          <span
            key={s}
            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
          >
            {s}
          </span>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Posted{" "}
        {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
      </p>
    </Link>
  );
}
