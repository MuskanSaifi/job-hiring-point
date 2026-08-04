import { DashboardNav } from "@/components/dashboard/DashboardNav";

const links = [
  { href: "/seeker/dashboard", label: "Dashboard" },
  { href: "/seeker/profile", label: "Job seeker profile" },
  { href: "/seeker/applications", label: "Applications" },
  { href: "/seeker/messages", label: "Messages" },
  { href: "/seeker/saved", label: "Saved jobs" },
  { href: "/seeker/recommended", label: "Recommended" },
  { href: "/seeker/alerts", label: "Job alerts" },
  { href: "/settings", label: "Account settings" },
];

export default function SeekerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-shell min-h-[calc(100vh-12rem)] bg-brand-50/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:flex-row">
        <DashboardNav title="Job Seeker" links={links} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
