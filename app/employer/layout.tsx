import Link from "next/link";

const links = [
  { href: "/employer/dashboard", label: "Dashboard" },
  { href: "/employer/company", label: "Company" },
  { href: "/employer/jobs", label: "Jobs" },
  { href: "/employer/jobs/new", label: "Post job" },
  { href: "/employer/subscription", label: "Subscription" },
];

export default function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:flex-row">
      <aside className="md:w-52">
        <nav className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-slate-800"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
