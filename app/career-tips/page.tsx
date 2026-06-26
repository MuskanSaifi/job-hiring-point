import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";
import { CAREER_ARTICLES } from "@/lib/career-articles";

export const metadata: Metadata = { title: "Career Tips" };

export default function CareerTipsPage() {
  return (
    <ContentPage
      title="Career Tips"
      subtitle="Expert advice to grow your career — resumes, interviews, salary, and more."
    >
      <div className="not-prose grid gap-4 sm:grid-cols-2">
        {CAREER_ARTICLES.map((a) => (
          <Link
            key={a.slug}
            href={`/career-tips/${a.slug}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-light">
              {a.category} · {a.readMinutes} min
            </span>
            <h2 className="mt-2 font-bold text-slate-900">{a.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{a.excerpt}</p>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-light">
              Read more →
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-8">
        <Link href="/blog">View all on our blog →</Link>
      </p>
    </ContentPage>
  );
}
