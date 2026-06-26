import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <ContentPage title="Terms & Conditions" subtitle="Last updated: June 2026">
      <p>By using Job Hiring Point, you agree to these terms.</p>
      <h2>Accounts</h2>
      <p>
        You must provide accurate information. You are responsible for keeping your
        login credentials secure. One person may not maintain multiple seeker accounts
        to abuse applications.
      </p>
      <h2>Job seekers</h2>
      <ul>
        <li>Resumes and profile information must be truthful</li>
        <li>Applications should be made in good faith</li>
        <li>Do not scrape or automate bulk applications</li>
      </ul>
      <h2>Employers</h2>
      <ul>
        <li>Job posts must describe real, legal openings</li>
        <li>Discriminatory listings are prohibited</li>
        <li>Subscription limits apply per plan tier</li>
        <li>Featured job payments are non-refundable once activated</li>
      </ul>
      <h2>Content moderation</h2>
      <p>
        We reserve the right to reject, edit, or remove job posts and suspend accounts
        that violate these terms.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        Job Hiring Point is a platform connecting parties. We do not guarantee hiring
        outcomes or the accuracy of third-party listings.
      </p>
    </ContentPage>
  );
}
