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
    { label: "Find Jobs", href: "/jobs" },
    { label: "Companies", href: "/jobs" },
    { label: "Career Tips", href: "#" },
    { label: "Resources", href: "#" },
    { label: "Salaries", href: "#" },
  ],
  seeker: [
    { label: "Create Profile", href: "/register" },
    { label: "My Applications", href: "/seeker/applications" },
    { label: "Saved Jobs", href: "/seeker/saved" },
    { label: "Upload Resume", href: "/seeker/profile" },
  ],
  employer: [
    { label: "Post a Job", href: "/employer/jobs/new" },
    { label: "Browse Candidates", href: "/employer/jobs" },
    { label: "Pricing", href: "/employer/subscription" },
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
    <footer className="mt-auto bg-brand text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <Logo imageClassName="h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]" />
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            India&apos;s trusted job portal connecting talent with top
            employers. Find jobs, apply easily, grow your career.
          </p>
          <div className="mt-5 flex gap-3">
            {[FaFacebookF, FaXTwitter, FaLinkedinIn, FaInstagram].map(
              (Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex size-9 items-center justify-center rounded-lg bg-brand-dark text-slate-400 transition hover:bg-brand-light hover:text-white"
                aria-label="Social"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-white">Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.quick.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">For Job Seekers</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.seeker.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">For Employers</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.employer.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-brand-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">Subscribe to our newsletter</h4>
          <p className="mt-2 text-sm text-slate-400">
            Get weekly job alerts and career tips.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="w-full rounded-lg border border-brand-dark bg-brand-dark/60 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-brand-light"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-brand-light px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-lighter"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-brand-dark">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 md:flex-row">
          <p>© {new Date().getFullYear()} Job Hiring Point. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="#" className="hover:text-slate-300">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-slate-300">
              Terms & Conditions
            </Link>
            <Link href="#" className="hover:text-slate-300">
              Contact Us
            </Link>
            <Link href="#" className="hover:text-slate-300">
              Help Center
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
