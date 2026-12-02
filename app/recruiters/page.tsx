import type { Metadata } from "next";
import {
  BarChart3,
  Building2,
  CreditCard,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";
import { MarketingLanding } from "@/components/marketing/MarketingLanding";
import { formatStat, loadPublicStats } from "@/lib/public-stats";

export const metadata: Metadata = {
  title: "For Recruiters",
  description: "Post jobs, review applicants, and hire faster with Job Hiring Point.",
};

export default async function RecruitersPage() {
  const stats = await loadPublicStats();
  return (
    <MarketingLanding
      badge="For recruiters"
      title="Hire the right talent, faster"
      subtitle="Post openings, manage applicants, and reach screened candidates — with flexible plans for startups and enterprises."
      primaryCta={{ label: "Post a hiring requirement", href: "/hire" }}
      secondaryCta={{ label: "View hiring packages", href: "/pricing/recruiters" }}
      stats={[
        { value: formatStat(stats.jobSeekerCount), label: "Candidates" },
        { value: "3 plans", label: "From free" },
        { value: "ATS", label: "Built-in" },
        { value: "Razorpay", label: "Secure pay" },
      ]}
      features={[
        {
          icon: Building2,
          title: "Company profile",
          desc: "Showcase your brand with a dedicated company page candidates can explore before applying.",
        },
        {
          icon: Users,
          title: "Applicant tracking",
          desc: "Review, shortlist, reject, or hire applicants from a clear dashboard.",
        },
        {
          icon: UserCheck,
          title: "Browse candidates",
          desc: "Search the talent pool and reach out to matching profiles.",
        },
        {
          icon: BarChart3,
          title: "Featured listings",
          desc: "Boost visibility with featured job posts that appear first in search results.",
        },
        {
          icon: CreditCard,
          title: "Flexible subscriptions",
          desc: "Start free, upgrade to Pro or Premium when you need more active job slots.",
        },
        {
          icon: Shield,
          title: "Verified platform",
          desc: "Moderated listings and secure payments through Razorpay.",
        },
      ]}
    />
  );
}
