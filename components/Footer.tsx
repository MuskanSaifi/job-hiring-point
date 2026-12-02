"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { Mail } from "lucide-react";
import toast from "react-hot-toast";
import { Logo } from "@/components/Logo";
import { loginUrl } from "@/lib/auth-redirect";

const FOOTER_LINKS = {
  quick: [
    { label: "Browse Jobs", href: "/jobs" },
    { label: "Companies", href: "/companies" },
    { label: "Packages", href: "/pricing" },
    { label: "Internships", href: "/internships" },
    { label: "Remote Jobs", href: "/remote-jobs" },
    { label: "Career Tips", href: "/career-tips" },
    { label: "Salaries", href: "/salaries" },
  ],
  seeker: [
    { label: "For Job Seekers", href: "/job-seekers" },
    { label: "Free seeker plan", href: "/pricing/job-seekers" },
    { label: "Create Profile", href: "/register" },
    { label: "Apply for a Job", href: "/apply" },
    { label: "My Applications", href: "/seeker/applications" },
    { label: "Saved Jobs", href: "/seeker/saved" },
    { label: "Job Alerts", href: "/seeker/alerts" },
    { label: "Account settings", href: "/settings" },
  ],
  recruiter: [
    { label: "For Recruiters", href: "/recruiters" },
    { label: "Hiring packages", href: "/pricing/recruiters" },
    { label: "Post Hiring Req.", href: "/hire" },
    { label: "Post a Job", href: loginUrl("recruiter", "/recruiter/jobs/new") },
    { label: "Browse Candidates", href: "/recruiter/candidates" },
    { label: "Recruiter Login", href: "/login/recruiter" },
  ],
};

export function Footer() {
  const [email, setEmail] = useState("");

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    void (async () => {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Subscribed!");
        setEmail("");
      } else {
        toast.error(data.error || "Subscribe failed");
      }
    })();
  }

  return (
    <footer className="mt-auto border-t border-brand-100 bg-gradient-to-b from-white via-brand-50/30 to-brand-50/60 text-slate-700">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:py-14 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <Logo variant="light" imageClassName="h-10 max-w-[200px] w-auto sm:h-12 sm:max-w-none" />
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            India&apos;s trusted job portal connecting talent with top
            recruiters. Find jobs, apply easily, grow your career.
          </p>
          <div className="mt-5 flex gap-2.5">
            {[FaFacebookF, FaXTwitter, FaLinkedinIn, FaInstagram].map(
              (Icon, i) => (
                <a
                  key={i}
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-xl border border-brand-100 bg-white text-brand shadow-sm transition hover:-translate-y-0.5 hover:border-brand-light hover:bg-brand-light hover:text-white hover:shadow-md"
                  aria-label="Social"
                >
                  <Icon className="size-4" />
                </a>
              )
            )}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-brand">Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.quick.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-slate-600 hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-brand">For Job Seekers</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.seeker.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-slate-600 hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-brand">For Recruiters</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.recruiter.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-slate-600 hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-brand">Newsletter</h4>
          <p className="mt-2 text-sm text-slate-600">
            Get weekly job alerts and career tips.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-brand-light px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand hover:shadow-md"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-brand-100 bg-brand text-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs md:flex-row">
          <p>© {new Date().getFullYear()} Job Hiring Point. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookies
            </Link>
            <Link href="/refund-policy" className="hover:text-white">
              Refunds
            </Link>
            <Link href="/security" className="hover:text-white">
              Security
            </Link>
            <Link href="/community-guidelines" className="hover:text-white">
              Community guidelines
            </Link>
            <Link href="/grievance" className="hover:text-white">
              Grievance
            </Link>
            <Link href="/delete-account" className="hover:text-white">
              Delete account
            </Link>
            <Link href="/careers" className="hover:text-white">
              Careers
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact
            </Link>
            <Link href="/help" className="hover:text-white">
              Help
            </Link>
            <Link href="/site-map" className="hover:text-white">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
