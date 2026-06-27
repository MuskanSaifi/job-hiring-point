import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Help Center" };

const FAQ = [
  {
    q: "How do I apply for a job?",
    a: "Create a seeker account, complete your profile, upload a resume, then click Apply on any job listing.",
  },
  {
    q: "How do recruiters post jobs?",
    a: "Register as a recruiter, set up your company profile, then go to Post a Job from your dashboard.",
  },
  {
    q: "What are job alerts?",
    a: "Save search criteria and get notified when matching jobs are posted. Manage alerts from your seeker dashboard.",
  },
  {
    q: "How does featured job listing work?",
    a: "Recruiters can boost visibility via Razorpay checkout on published jobs. Featured jobs appear first in search.",
  },
  {
    q: "Is Job Hiring Point free?",
    a: "Job seekers use the platform for free. Recruiters have a free tier with limited active jobs; paid plans unlock more.",
  },
];

export default function HelpPage() {
  return (
    <ContentPage title="Help Center" subtitle="Frequently asked questions">
      <div className="not-prose flex flex-col gap-4">
        {FAQ.map((item) => (
          <details
            key={item.q}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <summary className="cursor-pointer font-semibold text-slate-900">
              {item.q}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8">
        Still need help? <Link href="/contact">Contact our support team</Link>.
      </p>
    </ContentPage>
  );
}
