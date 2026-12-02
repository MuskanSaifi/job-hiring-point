import type { Metadata } from "next";
import {
  Bell,
  Bookmark,
  Briefcase,
  FileText,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { MarketingLanding } from "@/components/marketing/MarketingLanding";
import { formatStat, loadPublicStats } from "@/lib/public-stats";

export const metadata: Metadata = {
  title: "For Job Seekers",
  description: "Find jobs, upload your resume, and track applications on Job Hiring Point.",
};

export default async function JobSeekersPage() {
  const stats = await loadPublicStats();
  return (
    <MarketingLanding
      badge="For job seekers"
      title="Your next role starts here"
      subtitle="Search thousands of openings, apply with one profile, and get matched to roles that fit your skills — free for candidates."
      primaryCta={{ label: "Create free profile", href: "/register" }}
      secondaryCta={{ label: "View seeker packages", href: "/pricing/job-seekers" }}
      stats={[
        { value: formatStat(stats.jobCount), label: "Active jobs" },
        { value: formatStat(stats.companyCount), label: "Companies" },
        { value: "Free", label: "For seekers" },
        { value: "24/7", label: "Support" },
      ]}
      features={[
        {
          icon: Search,
          title: "Smart job search",
          desc: "Filter by category, location, salary, and experience. Save searches as job alerts.",
        },
        {
          icon: Upload,
          title: "One resume, many applications",
          desc: "Upload your resume once and apply to multiple roles with a single click.",
        },
        {
          icon: Sparkles,
          title: "AI recommendations",
          desc: "Get personalised job suggestions based on your skills and profile.",
        },
        {
          icon: Bookmark,
          title: "Save & track",
          desc: "Bookmark interesting roles and monitor application status from your dashboard.",
        },
        {
          icon: Bell,
          title: "Job alerts",
          desc: "Receive notifications when new jobs match your criteria.",
        },
        {
          icon: FileText,
          title: "Career resources",
          desc: "Resume tips, interview guides, and salary insights to help you negotiate better.",
        },
      ]}
    />
  );
}
