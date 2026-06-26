import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Job Hiring Point — India's trusted job portal.",
};

export default function AboutPage() {
  return (
    <ContentPage
      title="About Job Hiring Point"
      subtitle="Connecting talent with opportunity — inspired by platforms like Naukri, built for modern hiring."
    >
      <p>
        Job Hiring Point is a full-featured job portal where seekers discover roles,
        upload resumes, and track applications — while employers post jobs, review
        candidates, and grow their teams.
      </p>
      <h2>Our mission</h2>
      <p>
        We make hiring transparent and accessible for everyone: freshers, experienced
        professionals, startups, and enterprises across India.
      </p>
      <h2>What we offer</h2>
      <ul>
        <li>Thousands of job listings across categories</li>
        <li>Verified employer profiles and company pages</li>
        <li>Resume upload, job alerts, and skill-based matching</li>
        <li>Employer dashboards with applicant tracking</li>
        <li>Secure payments for premium listings and subscriptions</li>
      </ul>
      <p>
        <Link href="/jobs">Browse jobs</Link> or{" "}
        <Link href="/register">create your free account</Link> to get started.
      </p>
    </ContentPage>
  );
}
