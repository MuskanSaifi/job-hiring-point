import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Press & Media" };

const PRESS_ITEMS = [
  {
    date: "June 2026",
    title: "Job Hiring Point launches AI-powered job matching for Indian job seekers",
    outlet: "Press release",
  },
  {
    date: "May 2026",
    title: "Platform crosses 10,000 active job listings milestone",
    outlet: "Company news",
  },
  {
    date: "April 2026",
    title: "Job Hiring Point partners with Razorpay for secure recruiter subscriptions",
    outlet: "Partnership",
  },
];

export default function PressPage() {
  return (
    <ContentPage
      title="Press & Media"
      subtitle="News, announcements, and media resources."
    >
      <h2>Latest news</h2>
      <div className="not-prose flex flex-col gap-3">
        {PRESS_ITEMS.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-light">
              {item.date} · {item.outlet}
            </p>
            <h3 className="mt-2 font-bold text-slate-900">{item.title}</h3>
          </div>
        ))}
      </div>

      <h2>Media contact</h2>
      <p>
        For press enquiries, interviews, or logo assets, contact{" "}
        <a href="mailto:press@jobhiringpoint.com">press@jobhiringpoint.com</a>.
      </p>

      <h2>About us</h2>
      <p>
        Download our company overview and brand assets on request. Read more on our{" "}
        <Link href="/about">About page</Link>.
      </p>
    </ContentPage>
  );
}
