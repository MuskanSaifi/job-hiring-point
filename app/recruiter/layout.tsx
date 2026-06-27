import { DashboardNav } from "@/components/dashboard/DashboardNav";

const links = [
  { href: "/recruiter/dashboard", label: "Dashboard" },
  { href: "/recruiter/company", label: "Company" },
  { href: "/recruiter/jobs", label: "Jobs" },
  { href: "/recruiter/jobs/new", label: "Post job" },
  { href: "/recruiter/candidates", label: "Candidates" },
  { href: "/recruiter/subscription", label: "Subscription" },
];

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-12rem)] bg-brand-50/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:flex-row">
        <DashboardNav title="Recruiter" links={links} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
