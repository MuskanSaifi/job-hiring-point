import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Resources" };

const RESOURCES = [
  { title: "Resume templates", desc: "Use our profile section to upload PDF/DOC resumes recruiters can download." },
  { title: "Job search checklist", desc: "Set job alerts, save interesting roles, and track applications in one dashboard." },
  { title: "Interview preparation", desc: "Review the job description, prepare examples, and test your tech setup for video calls." },
  { title: "Recruiter branding", desc: "Complete your company page so candidates learn about your culture before applying." },
];

export default function ResourcesPage() {
  return (
    <ContentPage title="Career Resources" subtitle="Tools and guides for job seekers and recruiters.">
      <ul className="not-prose flex flex-col gap-4">
        {RESOURCES.map((r) => (
          <li
            key={r.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="font-bold text-slate-900">{r.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{r.desc}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <Link href="/register">Create a free account</Link> to access all features.
      </p>
    </ContentPage>
  );
}
