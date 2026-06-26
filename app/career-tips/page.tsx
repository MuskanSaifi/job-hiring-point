import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Career Tips" };

const ARTICLES = [
  {
    title: "How to write a resume that gets shortlisted",
    excerpt: "Structure your resume with clear sections, quantify achievements, and tailor skills to each role.",
    href: "/resources",
  },
  {
    title: "Ace your first job interview",
    excerpt: "Research the company, prepare STAR-format answers, and follow up with a thank-you note.",
    href: "/resources",
  },
  {
    title: "Switching careers in 2026",
    excerpt: "Identify transferable skills, upskill with online courses, and network on LinkedIn.",
    href: "/resources",
  },
  {
    title: "Negotiating your salary offer",
    excerpt: "Know market rates, consider total compensation, and negotiate respectfully after an offer.",
    href: "/salaries",
  },
];

export default function CareerTipsPage() {
  return (
    <ContentPage
      title="Career Tips"
      subtitle="Expert advice to grow your career — similar to Naukri's career guidance section."
    >
      <div className="not-prose grid gap-4 sm:grid-cols-2">
        {ARTICLES.map((a) => (
          <Link
            key={a.title}
            href={a.href}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
          >
            <h2 className="font-bold text-slate-900">{a.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{a.excerpt}</p>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-light">
              Read more →
            </span>
          </Link>
        ))}
      </div>
    </ContentPage>
  );
}
