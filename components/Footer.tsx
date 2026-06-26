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
import { Logo } from "@/components/Logo";

const FOOTER_LINKS = {
  quick: [
    { label: "Find Jobs", href: "/apply" },
    { label: "Companies", href: "/companies" },
    { label: "Career Tips", href: "/career-tips" },
    { label: "Resources", href: "/resources" },
    { label: "Salaries", href: "/salaries" },
  ],
  seeker: [
    { label: "Create Profile", href: "/register" },
    { label: "My Applications", href: "/seeker/applications" },
    { label: "Saved Jobs", href: "/seeker/saved" },
    { label: "Job Alerts", href: "/seeker/alerts" },
    { label: "Upload Resume", href: "/seeker/profile" },
  ],
  employer: [
    { label: "Post a Job", href: "/employer/jobs/new" },
    { label: "Browse Candidates", href: "/employer/candidates" },
    { label: "Pricing", href: "/pricing" },
    { label: "Employer Login", href: "/login?role=employer" },
  ],
};

export function Footer() {
  const [email, setEmail] = useState("");

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setEmail("");
  }

  return (
    <footer className="mt-auto border-t border-brand-100 bg-gradient-to-b from-white via-brand-50/40 to-brand-50 text-slate-700">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <Logo variant="light" imageClassName="h-12 w-auto sm:h-14" />
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            India&apos;s trusted job portal connecting talent with top
            employers. Find jobs, apply easily, grow your career.
          </p>
          <div className="mt-5 flex gap-3">
            {[FaFacebookF, FaXTwitter, FaLinkedinIn, FaInstagram].map(
              (Icon, i) => (
                <a
                  key={i}
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-lg border border-brand-100 bg-white text-brand shadow-sm transition hover:border-brand-light hover:bg-brand-light hover:text-white"
                  aria-label="Social"
                >
                  <Icon className="size-4" />
                </a>
              )
            )}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-slate-900">Quick Links</h4>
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
          <h4 className="font-semibold text-slate-900">For Job Seekers</h4>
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
          <h4 className="font-semibold text-slate-900">For Employers</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.employer.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-slate-600 hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-900">Subscribe to our newsletter</h4>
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
              className="shrink-0 rounded-xl bg-brand-light px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-brand-100 bg-brand text-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs md:flex-row">
          <p>© {new Date().getFullYear()} Job Hiring Point. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms & Conditions
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact Us
            </Link>
            <Link href="/help" className="hover:text-white">
              Help Center
            </Link>
            <Link href="/about" className="hover:text-white">
              About
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
