import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Sitemap" };

const SECTIONS = [
  {
    title: "Main",
    links: [
      { label: "Home", href: "/" },
      { label: "Browse jobs", href: "/jobs" },
      { label: "Companies", href: "/companies" },
      { label: "Apply for a job", href: "/apply" },
      { label: "Post hiring requirement", href: "/hire" },
    ],
  },
  {
    title: "For users",
    links: [
      { label: "Job seekers", href: "/job-seekers" },
      { label: "Recruiters", href: "/recruiters" },
      { label: "Internships", href: "/internships" },
      { label: "Remote jobs", href: "/remote-jobs" },
      { label: "Login", href: "/login" },
      { label: "Register", href: "/register" },
      { label: "Packages", href: "/pricing" },
      { label: "Job seeker plan", href: "/pricing/job-seekers" },
      { label: "Recruiter packages", href: "/pricing/recruiters" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Career tips", href: "/career-tips" },
      { label: "Blog", href: "/blog" },
      { label: "Resources", href: "/resources" },
      { label: "Salaries", href: "/salaries" },
      { label: "Help center", href: "/help" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Community guidelines", href: "/community-guidelines" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms & conditions", href: "/terms" },
      { label: "Cookie policy", href: "/cookies" },
      { label: "Refund policy", href: "/refund-policy" },
      { label: "Security", href: "/security" },
      { label: "Grievance redressal", href: "/grievance" },
      { label: "Delete account", href: "/delete-account" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
];

export default function SiteMapPage() {
  return (
    <ContentPage title="Sitemap" subtitle="All pages on Job Hiring Point.">
      <div className="not-prose grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="font-bold text-slate-900">{section.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-brand-light hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </ContentPage>
  );
}
