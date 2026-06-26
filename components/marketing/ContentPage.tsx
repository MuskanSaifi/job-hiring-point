import Link from "next/link";
import type { ReactNode } from "react";

type ContentPageProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function ContentPage({ title, subtitle, children }: ContentPageProps) {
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
          <h1 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 max-w-2xl text-base text-slate-600">{subtitle}</p>
          ) : null}
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-10 md:py-12">
        <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-brand-light">
          {children}
        </div>
      </div>
    </div>
  );
}
