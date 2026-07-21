import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Delete Account & Data",
  description:
    "Request deletion of your Job Hiring Point account and associated personal data.",
};

export default function DeleteAccountPage() {
  return (
    <ContentPage
      title="Delete your Job Hiring Point account"
      subtitle="Request account and data deletion for the Job Hiring Point mobile app and website."
    >
      <p>
        <strong>Job Hiring Point</strong> lets job seekers and recruiters delete their account
        and associated personal data on request. This page explains how to submit a deletion
        request and what we remove or retain.
      </p>

      <h2 className="mt-8 text-lg font-bold text-slate-900">How to request deletion</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
        <li>
          Email us at{" "}
          <a
            href="mailto:info@jobhiringpoint.com?subject=Account%20deletion%20request%20-%20Job%20Hiring%20Point"
            className="font-semibold text-brand-light hover:underline"
          >
            info@jobhiringpoint.com
          </a>{" "}
          from the email address linked to your account (or include your registered mobile
          number if you signed up with phone OTP).
        </li>
        <li>
          Use the subject line: <strong>Account deletion request — Job Hiring Point</strong>.
        </li>
        <li>
          In the message, include your full name and whether you registered as a{" "}
          <strong>Job Seeker</strong> or <strong>Recruiter</strong>.
        </li>
        <li>
          We will verify ownership (reply from registered email, or OTP to registered mobile)
          before processing the request.
        </li>
        <li>
          After verification, we delete or anonymize your account within{" "}
          <strong>30 days</strong> and email you when complete.
        </li>
      </ol>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Data that is deleted</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
        <li>Account profile (name, email, phone, role)</li>
        <li>Job seeker profile (headline, skills, education, experience, location)</li>
        <li>Uploaded resume files stored on our servers</li>
        <li>Recruiter company profile and logo (where applicable)</li>
        <li>Saved jobs, job alerts, and in-app notification history</li>
        <li>Chat messages tied to your user ID (subject to legal retention below)</li>
      </ul>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Data we may keep</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
        <li>
          Records required by law (e.g. payment invoices, tax, fraud prevention) — typically up
          to <strong>7 years</strong> where applicable
        </li>
        <li>
          Anonymized or aggregated analytics that cannot identify you
        </li>
        <li>
          Job application records may be retained in anonymized form for recruiter compliance
          where a legal obligation exists
        </li>
      </ul>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Delete data without deleting account</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        You can update or remove most profile fields anytime in the app under{" "}
        <strong>Profile</strong> or on the website. To remove specific data (e.g. resume only)
        without closing your account, email{" "}
        <a href="mailto:info@jobhiringpoint.com" className="font-semibold text-brand-light hover:underline">
          info@jobhiringpoint.com
        </a>{" "}
        with details.
      </p>

      <p className="mt-8 text-sm text-slate-600">
        See also our{" "}
        <Link href="/privacy" className="font-semibold text-brand-light hover:underline">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/grievance" className="font-semibold text-brand-light hover:underline">
          Grievance Redressal
        </Link>{" "}
        pages.
      </p>
    </ContentPage>
  );
}
