import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <ContentPage title="Privacy Policy" subtitle="Last updated: June 2026">
      <p>
        Job Hiring Point (&quot;we&quot;) respects your privacy. This policy explains how we
        collect, use, and protect your information when you use our website and services.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Account details: name, email, role (seeker/employer)</li>
        <li>Profile data: skills, education, resume files</li>
        <li>Employer data: company name, job postings, applicant information</li>
        <li>Usage data: pages visited, applications submitted, device/browser type</li>
      </ul>
      <h2>How we use your data</h2>
      <ul>
        <li>To match job seekers with relevant opportunities</li>
        <li>To allow employers to review applications</li>
        <li>To send notifications about applications and job alerts</li>
        <li>To process subscription and featured-job payments</li>
      </ul>
      <h2>Data security</h2>
      <p>
        Passwords are hashed. Sessions use secure HTTP-only cookies. Resume files are
        stored via Cloudinary with access controls.
      </p>
      <h2>Your rights</h2>
      <p>
        You may update or delete profile information from your dashboard. Contact us to
        request account deletion.
      </p>
      <h2>Contact</h2>
      <p>Questions? Email support@jobhiringpoint.com or visit our Contact page.</p>
    </ContentPage>
  );
}
