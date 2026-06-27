import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Remote Jobs",
  description: "Work from anywhere — browse remote and hybrid job openings.",
};

export default function RemoteJobsPage() {
  return (
    <ContentPage
      title="Remote & Hybrid Jobs"
      subtitle="Find roles that let you work from home or with flexible location."
    >
      <p>
        Remote work is growing across tech, marketing, customer support, and more.
        Search remote-friendly openings on Job Hiring Point and filter by location or
        keyword.
      </p>

      <div className="not-prose mt-6 flex flex-wrap gap-3">
        {["Remote", "Work from home", "Hybrid", "WFH"].map((term) => (
          <Link
            key={term}
            href={`/jobs?q=${encodeURIComponent(term)}`}
            className="rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand-light hover:text-white"
          >
            {term}
          </Link>
        ))}
      </div>

      <h2>Remote work tips</h2>
      <ul>
        <li>Confirm time-zone expectations and core hours in the interview.</li>
        <li>Set up a dedicated workspace and reliable internet.</li>
        <li>Ask about equipment stipends and communication tools used by the team.</li>
      </ul>

      <p className="mt-6">
        <Link
          href={`/jobs?jobType=remote`}
          className="inline-flex rounded-xl bg-brand-light px-5 py-2.5 text-sm font-bold text-white hover:bg-brand"
        >
          Search remote jobs
        </Link>
      </p>
    </ContentPage>
  );
}
