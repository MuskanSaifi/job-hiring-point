"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";

export function JobSkillMatch({ jobId }: { jobId: string }) {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState<{
    matchPercent: number;
    matchedSkills: string[];
    missingSkills: string[];
  } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "job_seeker") return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}/match`, {
          credentials: "include",
        });
        const j = await res.json();
        if (!res.ok) {
          if (!cancelled) setErr(j.error || "Could not load match");
          return;
        }
        if (!cancelled) {
          setData({
            matchPercent: j.matchPercent,
            matchedSkills: j.matchedSkills,
            missingSkills: j.missingSkills,
          });
        }
      } catch {
        if (!cancelled) setErr("Network error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [jobId, user]);

  if (!user || user.role !== "job_seeker") return null;
  if (err) return null;
  if (!data) {
    return (
      <p className="mt-4 text-sm text-slate-500">Loading skill match…</p>
    );
  }

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
        Profile match: {data.matchPercent}%
      </p>
      {data.missingSkills.length > 0 ? (
        <p className="mt-2 text-xs text-amber-800 dark:text-amber-200">
          Skills to strengthen: {data.missingSkills.join(", ")}
        </p>
      ) : (
        <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
          You cover all listed required skills.
        </p>
      )}
    </div>
  );
}
