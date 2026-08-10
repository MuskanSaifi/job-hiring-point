import type { Metadata } from "next";
import { SeekerPackagesView } from "@/components/marketing/SeekerPackagesView";

export const metadata: Metadata = {
  title: "Job Seeker Packages",
  description:
    "Job seeker packages on Job Hiring Point — Basic (free), Standard, and Premium career plans.",
};

export default function SeekerPricingPage() {
  return <SeekerPackagesView />;
}
