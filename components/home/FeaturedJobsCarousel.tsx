"use client";

import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FeaturedJobCard } from "./FeaturedJobCard";
import type { HomeJob } from "./HomeView";

const AUTO_SLIDE_MS = 3000;

export function FeaturedJobsCarousel({ jobs }: { jobs: HomeJob[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const scrollByOne = useCallback((direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el || jobs.length === 0) return;

    const firstCard = el.querySelector<HTMLElement>("[data-job-card]");
    const gap = 20;
    const step = (firstCard?.offsetWidth ?? 300) + gap;
    const maxScroll = el.scrollWidth - el.clientWidth;

    if (direction === 1 && el.scrollLeft >= maxScroll - 4) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (direction === -1 && el.scrollLeft <= 4) {
      el.scrollTo({ left: maxScroll, behavior: "smooth" });
      return;
    }

    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, [jobs.length]);

  useEffect(() => {
    if (jobs.length <= 1) return;

    const timer = window.setInterval(() => {
      if (!pausedRef.current) scrollByOne(1);
    }, AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [jobs.length, scrollByOne]);

  if (jobs.length === 0) {
    return (
      <p className="mt-6 text-center text-sm text-slate-500">
        No published jobs yet.
      </p>
    );
  }

  return (
    <div
      className="relative mx-auto mt-8 max-w-6xl px-4"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
    >
      <button
        type="button"
        onClick={() => scrollByOne(-1)}
        disabled={jobs.length <= 1}
        aria-label="Previous job"
        className="absolute left-1 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-brand-light hover:text-brand-light disabled:cursor-not-allowed disabled:opacity-40 sm:left-0 sm:size-10"
      >
        <ChevronLeft className="size-4 sm:size-5" />
      </button>

      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto scroll-smooth px-10 pb-2 sm:gap-5 sm:px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {jobs.map((job) => (
          <div key={job._id} data-job-card className="shrink-0">
            <FeaturedJobCard job={job} />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollByOne(1)}
        disabled={jobs.length <= 1}
        aria-label="Next job"
        className="absolute right-1 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-brand-light hover:text-brand-light disabled:cursor-not-allowed disabled:opacity-40 sm:right-0 sm:size-10"
      >
        <ChevronRight className="size-4 sm:size-5" />
      </button>
    </div>
  );
}
