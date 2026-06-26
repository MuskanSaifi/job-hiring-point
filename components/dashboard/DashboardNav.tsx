"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string };

export function DashboardNav({
  title,
  links,
}: {
  title: string;
  links: NavLink[];
}) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (pathname === href) return true;
    if (!pathname.startsWith(`${href}/`)) return false;
    return !links.some(
      (other) =>
        other.href !== href &&
        other.href.startsWith(href) &&
        (pathname === other.href || pathname.startsWith(`${other.href}/`))
    );
  }

  return (
    <aside className="md:w-56">
      <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">
        {title}
      </p>
      <nav className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {links.map((l) => {
          const active = isActive(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-brand-light text-white shadow-sm"
                  : "text-slate-600 hover:bg-brand-50 hover:text-brand"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
