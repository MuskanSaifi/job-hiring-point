import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Our commitment to making Job Hiring Point accessible to everyone.",
};

export default function AccessibilityPage() {
  return (
    <ContentPage
      title="Accessibility"
      subtitle="We are committed to an inclusive experience for all users."
    >
      <p>
        Job Hiring Point aims to meet WCAG 2.1 Level AA guidelines. We continuously
        improve keyboard navigation, colour contrast, and screen-reader compatibility.
      </p>
      <h2>What we support</h2>
      <ul>
        <li>Keyboard navigation for main actions and forms</li>
        <li>Semantic HTML and descriptive labels on inputs</li>
        <li>Sufficient colour contrast on text and buttons</li>
        <li>Responsive layouts for mobile and desktop</li>
      </ul>
      <h2>Feedback</h2>
      <p>
        If you encounter accessibility barriers, please{" "}
        <Link href="/contact">contact us</Link> with details about the page and issue.
        We aim to respond within 5 business days.
      </p>
    </ContentPage>
  );
}
