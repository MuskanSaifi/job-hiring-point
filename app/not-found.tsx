import Link from "next/link";
import { Briefcase, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-7xl font-extrabold text-brand-light/30">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 md:text-3xl">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">
        The page you are looking for does not exist or may have been moved. Try one of
        the links below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-light px-5 py-2.5 text-sm font-bold text-white hover:bg-brand"
        >
          <Home className="size-4" />
          Go home
        </Link>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-5 py-2.5 text-sm font-bold text-brand hover:bg-brand-50"
        >
          <Search className="size-4" />
          Browse jobs
        </Link>
        <Link
          href="/apply"
          className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-5 py-2.5 text-sm font-bold text-brand hover:bg-brand-50"
        >
          <Briefcase className="size-4" />
          Apply for a job
        </Link>
      </div>
    </div>
  );
}
