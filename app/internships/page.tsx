import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Internships",
  description: "Find internship opportunities for students and fresh graduates.",
};

export default function InternshipsPage() {
  return (
    <ContentPage
      title="Internship Opportunities"
      subtitle="Kick-start your career with internships from top companies across India."
    >
      <p>
        Whether you are in college or a recent graduate, internships help you build
        real-world skills and often lead to full-time offers. Browse internship and
        trainee roles on Job Hiring Point.
      </p>

      <div className="not-prose mt-6 grid gap-4 sm:grid-cols-2">
        {[
          { title: "Software intern", tag: "Tech" },
          { title: "Marketing intern", tag: "Marketing" },
          { title: "HR trainee", tag: "HR" },
          { title: "Data analyst intern", tag: "Analytics" },
        ].map((item) => (
          <Link
            key={item.title}
            href={`/jobs?jobType=internship&q=${encodeURIComponent("intern")}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
          >
            <span className="text-xs font-semibold uppercase text-brand-light">{item.tag}</span>
            <h3 className="mt-1 font-bold text-slate-900">{item.title}</h3>
            <span className="mt-2 inline-block text-sm font-semibold text-brand-light">
              View openings →
            </span>
          </Link>
        ))}
      </div>

      <h2>Tips for interns</h2>
      <ul>
        <li>Create a complete profile with academic projects and skills.</li>
        <li>Apply early — popular internships fill quickly.</li>
        <li>
          Read our{" "}
          <Link href="/career-tips/fresher-job-search">fresher job search guide</Link>.
        </li>
      </ul>

      <p className="mt-6">
        <Link
          href="/jobs?jobType=internship"
          className="inline-flex rounded-xl bg-brand-light px-5 py-2.5 text-sm font-bold text-white hover:bg-brand"
        >
          Browse all internship jobs
        </Link>
      </p>
    </ContentPage>
  );
}
