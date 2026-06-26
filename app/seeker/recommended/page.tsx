"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { JobListCard } from "@/components/jobs/JobListCard";

type Job = {
  _id: string;
  title: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  experienceMinYears: number;
  requiredSkills?: string[];
  companyId?: { name?: string; industry?: string };
};

export default function RecommendedJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/seeker/recommended", { credentials: "include" });
      const data = await res.json();
      setJobs(data.jobs || []);
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Recommended for you</h1>
      <p className="mt-1 text-sm text-slate-500">
        Jobs matched to your profile skills.{" "}
        <Link href="/seeker/profile" className="font-medium text-brand-light hover:underline">
          Update skills
        </Link>
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {jobs.map((job) => (
          <JobListCard key={job._id} job={job} />
        ))}
      </ul>
      {jobs.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-200 py-12 text-center text-slate-500">
          Add skills to your profile to see personalized recommendations.
        </p>
      ) : null}
    </div>
  );
}
