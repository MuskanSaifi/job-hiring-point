import { DashboardNav } from "@/components/dashboard/DashboardNav";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/inbox", label: "Inbox" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-12rem)] bg-brand-50/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:flex-row">
        <DashboardNav title="Admin" links={links} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
