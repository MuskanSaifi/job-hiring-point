import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description:
    "Rules for jobs, profiles, and messages on Job Hiring Point, and how to report abuse.",
};

export default function CommunityGuidelinesPage() {
  return (
    <ContentPage
      title="Community Guidelines"
      subtitle="Jobs, profiles, and messages on Job Hiring Point must be lawful and honest."
    >
      <p>
        These guidelines apply to the website and the Job Hiring Point app. They sit alongside
        our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>What you may post</h2>
      <ul>
        <li>A real job, with a clear role, location, and the employer who is hiring.</li>
        <li>A profile and resume that describe your own experience.</li>
        <li>Messages about a job, an application, or a hiring conversation.</li>
      </ul>

      <h2>What is not allowed</h2>
      <ul>
        <li>Fake jobs, fee-for-job scams, or listings that ask for money to apply.</li>
        <li>Harassment, hate, sexual content, threats, or content that targets a child.</li>
        <li>Someone else’s resume, identity, or company without permission.</li>
        <li>Spam, malware, or attempts to collect passwords or payment details in chat.</li>
      </ul>

      <h2>Report and block</h2>
      <p>
        In the app, use the flag on a job or in a chat to report it. Reporting a chat also
        blocks that person on your device. On the website, use the{" "}
        <Link href="/grievance">grievance form</Link> and choose harassment, fraud, or privacy.
      </p>
      <p>
        We review reports of objectionable jobs, profiles, and messages within 24 hours. If a
        report is valid, we remove the content and may suspend the account that posted it.
      </p>

      <h2>Contact</h2>
      <p>
        Email <a href="mailto:info@jobhiringpoint.com">info@jobhiringpoint.com</a> or visit{" "}
        <Link href="/contact">Contact</Link>. To close your account, follow{" "}
        <Link href="/delete-account">Delete account</Link>.
      </p>
    </ContentPage>
  );
}
