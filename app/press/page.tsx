import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Press & Media",
  description: "Media contact for Job Hiring Point.",
};

export default function PressPage() {
  return (
    <ContentPage title="Press & Media" subtitle="How journalists can reach Job Hiring Point.">
      <p>
        For interviews, fact checks, or a short company description, email{" "}
        <a href="mailto:info@jobhiringpoint.com">info@jobhiringpoint.com</a> with the subject
        “Press”. We reply on business days.
      </p>
      <h2>Company facts</h2>
      <ul>
        <li>Product: a job portal for seekers and recruiters, on the web and in the mobile app.</li>
        <li>
          Office: Plot No. G-20, Office No. 111, Sector 63, Gautam Budh Nagar, Noida, Uttar
          Pradesh 201301, India.
        </li>
        <li>
          Public pages: <Link href="/about">About</Link>, <Link href="/privacy">Privacy</Link>,{" "}
          <Link href="/terms">Terms</Link>.
        </li>
      </ul>
      <p>
        We do not publish third-party coverage on this page. Please confirm any figure with us
        before you print it.
      </p>
    </ContentPage>
  );
}
