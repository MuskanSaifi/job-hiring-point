"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  JobFiltersSidebar,
  type JobFilters,
} from "@/components/jobs/JobFiltersSidebar";
import { JobListCard } from "@/components/jobs/JobListCard";

type Job = {
  _id: string;
  title: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  experienceMinYears: number;
  isFeatured?: boolean;
  requiredSkills?: string[];
  createdAt?: string;
  companyId?: { name?: string; industry?: string };
};

type CatOption = { _id: string; name: string; slug: string };

const EMPTY_FILTERS: JobFilters = {
  q: "",
  location: "",
  salaryMin: "",
  salaryMax: "",
  experience: "",
  category: "",
  skills: "",
  jobType: "",
};

const PAGE_SIZE = 12;

function readFiltersFromUrl(): JobFilters {
  if (typeof window === "undefined") return EMPTY_FILTERS;
  const sp = new URLSearchParams(window.location.search);
  return {
    q: sp.get("q") || "",
    location: sp.get("location") || "",
    salaryMin: sp.get("salaryMin") || "",
    salaryMax: sp.get("salaryMax") || "",
    experience: sp.get("experience") || "",
    category: sp.get("category") || "",
    skills: sp.get("skills") || "",
    jobType: sp.get("jobType") || "",
  };
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<CatOption[]>([]);
  const [filters, setFilters] = useState<JobFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<"relevance" | "salary" | "date">(
    "relevance"
  );
  const [page, setPage] = useState(1);
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => {
    setFilters(readFiltersFromUrl());
    const sp = new URLSearchParams(window.location.search);
    setPage(Math.max(1, Number(sp.get("page")) || 1));
  }, []);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/categories");
      const data = await res.json();
      const raw = (data.categories || []) as {
        _id: string;
        name: string;
        slug: string;
      }[];
      setCategories(
        raw.map((c) => ({ _id: c._id, name: c.name, slug: c.slug }))
      );
    })();
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams();
    if (filters.q) sp.set("q", filters.q);
    if (filters.location) sp.set("location", filters.location);
    if (filters.salaryMin) sp.set("salaryMin", filters.salaryMin);
    if (filters.salaryMax) sp.set("salaryMax", filters.salaryMax);
    if (filters.experience && filters.experience !== "0")
      sp.set("experience", filters.experience);
    if (filters.category) sp.set("category", filters.category);
    if (filters.skills) sp.set("skills", filters.skills);
    if (filters.jobType) sp.set("jobType", filters.jobType);
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    const next = qs ? `?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", next);
  }, [filters, page]);

  useEffect(() => {
    const sp = new URLSearchParams();
    if (filters.q) sp.set("q", filters.q);
    if (filters.location) sp.set("location", filters.location);
    if (filters.salaryMin) sp.set("salaryMin", filters.salaryMin);
    if (filters.salaryMax) sp.set("salaryMax", filters.salaryMax);
    if (filters.experience && filters.experience !== "0")
      sp.set("experience", filters.experience);
    if (filters.category) sp.set("category", filters.category);
    if (filters.skills) sp.set("skills", filters.skills);
    if (filters.jobType) sp.set("jobType", filters.jobType);
    sp.set("page", String(page));
    sp.set("limit", String(PAGE_SIZE));

    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/jobs?${sp.toString()}`);
      const data = await res.json();
      if (!cancelled) {
        setJobs(data.jobs || []);
        setTotal(data.total ?? 0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filters, page]);

  const sortedJobs = useMemo(() => {
    const list = [...jobs];
    if (sort === "salary") {
      list.sort((a, b) => b.salaryMax - a.salaryMax);
    } else if (sort === "date") {
      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    }
    return list;
  }, [jobs, sort]);

  function patchFilters(patch: Partial<JobFilters>) {
    setPage(1);
    setFilters((f) => ({ ...f, ...patch }));
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Browse jobs</h1>
            <p className="mt-1 text-sm text-slate-500">
              {total} openings in India
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileFilters((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm lg:hidden"
          >
            <SlidersHorizontal className="size-4" />
            Filters
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <JobFiltersSidebar
              filters={filters}
              categories={categories}
              onChange={patchFilters}
              onClear={() => {
                setPage(1);
                setFilters(EMPTY_FILTERS);
              }}
            />
          </div>

          {mobileFilters ? (
            <div className="fixed inset-0 z-50 lg:hidden">
              <button
                type="button"
                className="absolute inset-0 bg-slate-900/50"
                aria-label="Close filters"
                onClick={() => setMobileFilters(false)}
              />
              <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Filters</h2>
                  <button
                    type="button"
                    onClick={() => setMobileFilters(false)}
                    className="rounded-lg px-3 py-1.5 text-sm font-semibold text-brand-light"
                  >
                    Done
                  </button>
                </div>
                <JobFiltersSidebar
                  filters={filters}
                  categories={categories}
                  onChange={patchFilters}
                  onClear={() => {
                    setPage(1);
                    setFilters(EMPTY_FILTERS);
                  }}
                />
              </div>
            </div>
          ) : null}

          <div className="min-w-0">
            <div className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-600">
                {total > 0 ? (
                  <>
                    <span className="font-semibold text-slate-800">{rangeStart}</span>
                    {" – "}
                    <span className="font-semibold text-slate-800">{rangeEnd}</span>
                    {" of "}
                    <span className="font-semibold text-slate-800">{total}</span>
                    {" Jobs"}
                  </>
                ) : (
                  "No jobs found"
                )}
              </p>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as "relevance" | "salary" | "date")
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-500"
                >
                  <option value="relevance">Relevance</option>
                  <option value="date">Date</option>
                  <option value="salary">Salary</option>
                </select>
              </div>
            </div>

            <ul className="flex flex-col gap-3">
              {sortedJobs.map((job) => (
                <JobListCard key={job._id} job={job} />
              ))}
            </ul>

            {sortedJobs.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white py-16 text-center">
                <p className="text-slate-500">No jobs match your filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters(EMPTY_FILTERS);
                  }}
                  className="mt-3 text-sm font-semibold text-blue-600 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}

            {totalPages > 1 ? (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
