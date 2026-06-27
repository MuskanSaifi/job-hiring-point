import type { Metadata } from "next";
import { PricingView } from "@/components/marketing/PricingView";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple recruiter pricing for Job Hiring Point. Free tier, Pro and Premium plans, plus featured job boosts. Job seekers always free.",
};

export default function PricingPage() {
  return <PricingView />;
}
