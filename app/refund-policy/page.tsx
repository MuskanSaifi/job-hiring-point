import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPolicyPage() {
  return (
    <ContentPage title="Refund Policy" subtitle="Last updated: June 2026">
      <p>
        This policy applies to recruiter subscriptions and featured job payments made
        through Job Hiring Point via Razorpay.
      </p>
      <h2>Subscription plans</h2>
      <ul>
        <li>
          Paid plans (Pro, Premium) activate immediately upon successful payment and
          remain valid for the purchased duration.
        </li>
        <li>
          Subscriptions are generally non-refundable once activated, except where
          required by applicable law.
        </li>
        <li>
          If a technical error prevented your plan from activating, contact us within
          7 days for a review.
        </li>
      </ul>
      <h2>Featured job listings</h2>
      <ul>
        <li>Featured status is applied immediately after payment verification.</li>
        <li>Featured job boosts are non-refundable once the listing goes live.</li>
        <li>
          If a job is rejected during moderation before going live, a full refund or
          credit will be issued.
        </li>
      </ul>
      <h2>How to request a refund</h2>
      <p>
        Email{" "}
        <a href="mailto:billing@jobhiringpoint.com">billing@jobhiringpoint.com</a> with
        your registered email, payment ID, and reason. We respond within 5 business
        days.
      </p>
      <p>
        See also our <Link href="/terms">Terms & Conditions</Link> and{" "}
        <Link href="/contact">Contact page</Link>.
      </p>
    </ContentPage>
  );
}
