import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";
import { CAREER_ARTICLES } from "@/lib/career-articles";

export const metadata: Metadata = {
  title: "Blog",
  description: "Career advice, hiring tips, and platform updates from Job Hiring Point.",
};

export default function BlogPage() {
  return (
    <ContentPage
      title="Blog"
      subtitle="Career advice, hiring insights, and updates from the Job Hiring Point team."
    >
      <div className="not-prose grid gap-4 sm:grid-cols-2">
        {CAREER_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            href={`/career-tips/${article.slug}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-light">
              {article.category} · {article.readMinutes} min read
            </span>
            <h2 className="mt-2 font-bold text-slate-900">{article.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{article.excerpt}</p>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-light">
              Read article →
            </span>
          </Link>
        ))}
      </div>
    </ContentPage>
  );
}
