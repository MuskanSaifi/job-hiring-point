"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Candidate = {
  _id: string;
  status: string;
  appliedAt: string;
  jobId: string;
  jobTitle: string;
  seeker: { name: string; email: string };
};

export default function RecruiterCandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/recruiter/candidates", { credentials: "include" });
      const data = await res.json();
      setCandidates(data.candidates || []);
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Browse candidates</h1>
      <p className="mt-1 text-sm text-slate-500">
        All applicants across your job postings.
      </p>
      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Candidate</th>
              <th className="px-4 py-3 font-semibold">Job</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Applied</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c._id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{c.seeker.name}</p>
                  <p className="text-xs text-slate-500">{c.seeker.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/recruiter/jobs/${c.jobId}/applicants`}
                    className="text-brand-light hover:underline"
                  >
                    {c.jobTitle}
                  </Link>
                </td>
                <td className="px-4 py-3 capitalize">{c.status.replace(/_/g, " ")}</td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(c.appliedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {candidates.length === 0 ? (
          <p className="py-12 text-center text-slate-500">No applicants yet.</p>
        ) : null}
      </div>
    </div>
  );
}
