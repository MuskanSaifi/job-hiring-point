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
    <aside className="w-full shrink-0 md:w-56">
      <p className="mb-3 hidden px-1 text-xs font-bold uppercase tracking-wider text-slate-400 md:block">
        {title}
      </p>
      <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:flex-col md:overflow-visible md:p-2 [&::-webkit-scrollbar]:hidden">
        {links.map((l) => {
          const active = isActive(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition md:shrink md:whitespace-normal ${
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
