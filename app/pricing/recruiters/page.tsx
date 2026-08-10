import type { Metadata } from "next";
import { RecruiterPackagesView } from "@/components/marketing/RecruiterPackagesView";

export const metadata: Metadata = {
  title: "Recruiter Packages",
  description:
    "Hiring packages for employers — Basic, Standard, Premium, and Elite on Job Hiring Point.",
};

export default function RecruiterPricingPage() {
  return <RecruiterPackagesView />;
}
