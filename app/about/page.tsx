import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Job Hiring Point is an Indian job portal for seekers and recruiters, on the web and on iOS and Android.",
};
const ADDRESS =
  "Plot No. G-20, Office No. 111, Sector 63, Gautam Budh Nagar, Noida, Uttar Pradesh 201301, India.";

export default function AboutPage() {
  return (
    <ContentPage
      title="About Job Hiring Point"
      subtitle="A job portal for people looking for work and for teams that are hiring, across India."
    >
      <p>
        Job Hiring Point helps job seekers find roles, keep a profile and resume, and track
        applications. Recruiters post jobs, review applicants, and message candidates. The same
        account works on the website and in the Job Hiring Point app for iPhone, iPad, and
        Android.
      </p>

      <h2>What you can do</h2>
      <ul>
        <li>Search jobs by role, city, and skills, and save the ones you want to revisit.</li>
        <li>Apply with your profile and resume, then follow each application.</li>
        <li>Set job alerts and open messages with a recruiter about a listing.</li>
        <li>Post a job, manage a company page, and review applicants if you are hiring.</li>
        <li>Report a listing or a conversation, and request deletion of your account.</li>
      </ul>

      <h2>Who we are</h2>
      <p>
        Job Hiring Point is operated from Noida, Uttar Pradesh. We publish jobs and company
        information supplied by recruiters, and profiles supplied by job seekers. We do not
        guarantee a hire or a job offer.
      </p>
      <p>
        Office: {ADDRESS}
      </p>

      <h2>Support</h2>
      <p>
        Email{" "}
        <a href="mailto:info@jobhiringpoint.com">info@jobhiringpoint.com</a> for account help,
        a listing complaint, or a privacy question. You can also use the{" "}
        <Link href="/contact">contact form</Link>, the <Link href="/help">help center</Link>, or
        the <Link href="/grievance">grievance form</Link>.
      </p>
      <p>
        Read our <Link href="/terms">Terms</Link>, <Link href="/privacy">Privacy Policy</Link>,{" "}
        <Link href="/community-guidelines">Community Guidelines</Link>, and{" "}
        <Link href="/delete-account">account deletion</Link> page before you create an account.
      </p>
    </ContentPage>
  );
}