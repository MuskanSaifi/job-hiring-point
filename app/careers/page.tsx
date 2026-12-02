import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Careers at Job Hiring Point",
  description: "How to contact Job Hiring Point about working with the team.",
};

export default function CareersPage() {
  return (
    <ContentPage
      title="Careers at Job Hiring Point"
      subtitle="We are not listing open roles on this page right now."
    >
      <p>
        Job Hiring Point is a small team in Noida. When a role is open, it is posted as a job
        on this site like any other listing. This page is not a set of vacancies.
      </p>
      <p>
        If you want to introduce yourself for a future role, email{" "}
        <a href="mailto:info@jobhiringpoint.com">info@jobhiringpoint.com</a> with the subject
        “Careers” and a short note plus your resume. You can also use the{" "}
        <Link href="/contact?subject=Careers">contact form</Link>.
      </p>
      <p>
        Office: Plot No. G-20, Office No. 111, Sector 63, Gautam Budh Nagar, Noida, Uttar
        Pradesh 201301.
      </p>
      <p>
        Looking for a job at another company? <Link href="/jobs">Browse jobs</Link>.
      </p>
    </ContentPage>
  );
}
