import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Cookie Policy" };

export default function CookiesPage() {
  return (
    <ContentPage title="Cookie Policy" subtitle="Last updated: June 2026">
      <p>
        This policy explains how Job Hiring Point uses cookies and similar technologies
        when you visit our website.
      </p>
      <h2>What are cookies?</h2>
      <p>
        Cookies are small text files stored on your device. They help us remember your
        login session, preferences, and how you use the site.
      </p>
      <h2>Cookies we use</h2>
      <ul>
        <li>
          <strong>Essential:</strong> Authentication session cookie to keep you signed in
          securely (HTTP-only).
        </li>
        <li>
          <strong>Functional:</strong> Remember filter preferences and UI state during
          your visit.
        </li>
        <li>
          <strong>Analytics:</strong> Anonymous usage data to improve performance and
          features (if enabled).
        </li>
      </ul>
      <h2>Managing cookies</h2>
      <p>
        You can block or delete cookies in your browser settings. Note that disabling
        essential cookies will prevent you from staying logged in.
      </p>
      <h2>Third parties</h2>
      <p>
        Payment processing (Razorpay) and file storage (Cloudinary) may set their own
        cookies when you use those features.
      </p>
      <p>
        Questions? See our <Link href="/privacy">Privacy Policy</Link> or{" "}
        <Link href="/contact">contact us</Link>.
      </p>
    </ContentPage>
  );
}
