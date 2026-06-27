import Link from "next/link";
import type { ReactNode } from "react";

type ContentPageProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Full-width legal layout — no card, no max-width container */
  plain?: boolean;
};

export function ContentPage({ title, subtitle, children, plain = false }: ContentPageProps) {
  if (plain) {
    return (
      <div className="w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
        <p className="text-sm font-medium text-brand-light">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          {" / "}
          <span className="text-slate-500">{title}</span>
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl md:text-4xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 text-base text-slate-600">{subtitle}</p>
        ) : null}
        <div className="mt-8">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-50">
      <div className="border-b border-brand-100 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-10 md:py-12">
          <p className="text-sm font-medium text-brand-light">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            {" / "}
            <span className="text-slate-500">{title}</span>
          </p>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl md:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 max-w-2xl text-base text-slate-600">{subtitle}</p>
          ) : null}
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10 md:py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 [&_a]:font-medium [&_a]:text-brand-light [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-8 [&_h2]:border-l-4 [&_h2]:border-brand-light [&_h2]:pl-3 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2:first-child]:mt-0 [&_li]:leading-relaxed [&_p]:leading-7 [&_p]:text-slate-700 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </div>
  );
}
