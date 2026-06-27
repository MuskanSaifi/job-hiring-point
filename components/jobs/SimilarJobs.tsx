"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { JobListCard } from "./JobListCard";

type SimilarJob = {
  _id: string;
  title: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  experienceMinYears: number;
  jobType?: string;
  requiredSkills?: string[];
  createdAt?: string;
  companyId?: { name?: string };
};

export function SimilarJobs({ jobId }: { jobId: string }) {
  const [jobs, setJobs] = useState<SimilarJob[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/jobs/${jobId}/similar`);
      const data = await res.json();
      if (res.ok) setJobs(data.jobs || []);
    })();
  }, [jobId]);

  if (jobs.length === 0) return null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-xl font-bold text-slate-900">Similar jobs</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {jobs.map((job) => (
          <JobListCard key={job._id} job={job} />
        ))}
      </ul>
      <p className="mt-4 text-center text-sm">
        <Link href="/jobs" className="font-semibold text-brand-light hover:underline">
          Browse all jobs →
        </Link>
      </p>
    </section>
  );
}
