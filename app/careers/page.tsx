import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Careers at Job Hiring Point",
  description: "Join our team and help millions of Indians find meaningful work.",
};

const OPEN_ROLES = [
  {
    title: "Senior Full-Stack Engineer",
    team: "Engineering",
    location: "Remote / Indore",
    type: "Full-time",
  },
  {
    title: "Product Designer",
    team: "Design",
    location: "Remote",
    type: "Full-time",
  },
  {
    title: "Customer Success Manager",
    team: "Operations",
    location: "Indore",
    type: "Full-time",
  },
  {
    title: "Content Writer — Career Advice",
    team: "Marketing",
    location: "Remote",
    type: "Part-time",
  },
];

export default function CareersPage() {
  return (
    <ContentPage
      title="Careers at Job Hiring Point"
      subtitle="We're building India's most trusted job platform. Come grow with us."
    >
      <p>
        Job Hiring Point connects job seekers with recruiters across India. If you care
        about impact, transparency, and great product craft — we would love to hear from
        you.
      </p>

      <h2>Open positions</h2>
      <div className="not-prose flex flex-col gap-3">
        {OPEN_ROLES.map((role) => (
          <div
            key={role.title}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h3 className="font-bold text-slate-900">{role.title}</h3>
              <p className="mt-1 text-sm text-slate-600">
                {role.team} · {role.location} · {role.type}
              </p>
            </div>
            <Link
              href={`/contact?subject=Application: ${encodeURIComponent(role.title)}`}
              className="shrink-0 rounded-lg bg-brand-light px-4 py-2 text-center text-sm font-semibold text-white hover:bg-brand"
            >
              Apply now
            </Link>
          </div>
        ))}
      </div>

      <h2>Why work with us?</h2>
      <ul>
        <li>Remote-friendly culture with flexible hours</li>
        <li>Health insurance and learning budget</li>
        <li>Meaningful work that helps people find jobs</li>
        <li>Small team — your ideas ship fast</li>
      </ul>

      <p>
        Don&apos;t see a fit? Send your resume to{" "}
        <a href="mailto:careers@jobhiringpoint.com">careers@jobhiringpoint.com</a> and
        we&apos;ll keep you in mind for future roles.
      </p>
    </ContentPage>
  );
}
