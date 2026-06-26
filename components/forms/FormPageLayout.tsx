import type { ReactNode } from "react";
import Link from "next/link";

type FormPageLayoutProps = {
  active: "jobs" | "companies";
  children: ReactNode;
};

export function FormPageLayout({ active, children }: FormPageLayoutProps) {
  return (
    <div className="min-h-screen bg-[#0c2340]">
      <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
          Start here
        </p>
        <h1 className="mt-3 text-center font-serif text-3xl font-bold text-white md:text-4xl">
          Two doors. One process that works.
        </h1>

        <div className="mt-6 flex justify-center gap-2">
          <Link
            href="/apply"
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              active === "jobs"
                ? "bg-white text-brand"
                : "border border-white/20 text-white hover:bg-white/10"
            }`}
          >
            Find Jobs
          </Link>
          <Link
            href="/hire"
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              active === "companies"
                ? "bg-white text-brand"
                : "border border-white/20 text-white hover:bg-white/10"
            }`}
          >
            Find Companies
          </Link>
        </div>

        <div className="mt-8">{children}</div>

        <p className="mt-8 text-center text-sm text-slate-400">
          Prefer browsing?{" "}
          <Link href="/jobs" className="text-orange-400 hover:underline">
            Search all jobs
          </Link>
          {" · "}
          <Link href="/companies" className="text-orange-400 hover:underline">
            Browse companies
          </Link>
        </p>
      </div>
    </div>
  );
}
