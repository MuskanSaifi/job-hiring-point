import type { ReactNode } from "react";
import Link from "next/link";

type FormPageLayoutProps = {
  active: "jobs" | "companies";
  children: ReactNode;
};

export function FormPageLayout({ active, children }: FormPageLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-brand-dark via-brand to-brand-dark">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,140,161,0.15),transparent_55%)]" />
      <div className="relative mx-auto max-w-6xl px-4 py-10 md:py-14">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-brand-lighter">
          Start here
        </p>
        <h1 className="mt-3 text-center text-3xl font-bold text-white md:text-4xl">
          Two doors. One process that works.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-center text-sm text-slate-300">
          Whether you&apos;re hiring or looking — submit once and we handle the rest.
        </p>

        <div className="mt-8 flex justify-center">
          <div className="inline-flex rounded-full bg-white/10 p-1 ring-1 ring-white/15">
            <Link
              href="/apply"
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                active === "jobs"
                  ? "bg-white text-brand shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              Find Jobs
            </Link>
            <Link
              href="/hire"
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                active === "companies"
                  ? "bg-white text-brand shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              Find Companies
            </Link>
          </div>
        </div>

        <div className="mt-8">{children}</div>

        <p className="mt-8 text-center text-sm text-slate-400">
          Prefer browsing?{" "}
          <Link href="/jobs" className="font-medium text-brand-lighter hover:underline">
            Search all jobs
          </Link>
          {" · "}
          <Link href="/companies" className="font-medium text-brand-lighter hover:underline">
            Browse companies
          </Link>
        </p>
      </div>
    </div>
  );
}
