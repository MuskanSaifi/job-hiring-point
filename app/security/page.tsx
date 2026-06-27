import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return (
    <ContentPage
      title="Security & Trust"
      subtitle="How we protect your data on Job Hiring Point."
    >
      <h2>Account security</h2>
      <ul>
        <li>Passwords are hashed with bcrypt — we never store plain-text passwords.</li>
        <li>Authentication uses secure HTTP-only cookies with JWT tokens.</li>
        <li>Inactive accounts can be suspended by administrators.</li>
      </ul>
      <h2>Data protection</h2>
      <ul>
        <li>Resume files are stored on Cloudinary with access controls.</li>
        <li>MongoDB Atlas hosts our database with encryption in transit.</li>
        <li>Payment data is handled by Razorpay — we do not store card details.</li>
      </ul>
      <h2>Platform integrity</h2>
      <ul>
        <li>Job listings are moderated to reduce spam and fraudulent posts.</li>
        <li>Recruiter accounts are verified before publishing.</li>
        <li>Applicants control what information is shared with recruiters.</li>
      </ul>
      <h2>Report a concern</h2>
      <p>
        If you notice suspicious activity or a security issue, email{" "}
        <a href="mailto:security@jobhiringpoint.com">security@jobhiringpoint.com</a> or
        use our <Link href="/grievance">grievance redressal</Link> form.
      </p>
      <p>
        Read our full <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </ContentPage>
  );
}
