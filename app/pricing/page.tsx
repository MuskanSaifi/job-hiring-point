import type { Metadata } from "next";
import { PricingHubView } from "@/components/marketing/PricingHubView";

export const metadata: Metadata = {
  title: "Packages",
  description:
    "Choose Job Hiring Point plans by role — free forever for job seekers, or hiring packages for recruiters (Basic, Standard, Premium, Elite).",
};

export default function PricingPage() {
  return <PricingHubView />;
}
