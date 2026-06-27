"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Search } from "lucide-react";

type Company = {
  _id: string;
  name: string;
  industry?: string;
  companySize?: string;
  jobCount: number;
  logoUrl?: string;
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      sp.set("limit", "48");
      const res = await fetch(`/api/companies?${sp}`);
      const data = await res.json();
      if (!cancelled) {
        setCompanies(data.companies || []);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Browse companies
          </h1>
          <p className="mt-2 text-slate-600">
            Discover top recruiters hiring on Job Hiring Point — like Naukri&apos;s
            company search.
          </p>
          <div className="relative mt-6 max-w-xl">
            <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by company name or industry"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {loading ? (
          <p className="text-center text-slate-500">Loading companies…</p>
        ) : companies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white py-16 text-center">
            <Building2 className="mx-auto size-10 text-slate-300" />
            <p className="mt-3 text-slate-600">No companies found.</p>
            <Link href="/jobs" className="mt-2 inline-block text-sm font-semibold text-brand-light hover:underline">
              Browse all jobs →
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <Link
                key={c._id}
                href={`/companies/${c._id}`}
                className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
              >
                <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-lg font-bold text-brand-light">
                  {c.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.logoUrl} alt="" className="size-full rounded-xl object-cover" />
                  ) : (
                    c.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-bold text-slate-900">{c.name}</h2>
                  {c.industry ? (
                    <p className="mt-0.5 truncate text-sm text-slate-500">{c.industry}</p>
                  ) : null}
                  <p className="mt-2 text-sm font-semibold text-brand-light">
                    {c.jobCount} open {c.jobCount === 1 ? "job" : "jobs"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
