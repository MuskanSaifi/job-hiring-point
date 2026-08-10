"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { ChevronDown, Menu, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { NotificationsBell } from "@/components/NotificationsBell";
import { Logo } from "@/components/Logo";
import { recruiterGateHref } from "@/lib/auth-redirect";

const NAV_LINKS = [
  { href: "/jobs", label: "Find Jobs" },
  { href: "/companies", label: "Find Companies" },
  { href: "/pricing", label: "Packages" },
  { href: "/career-tips", label: "Career Tips" },
  { href: "/resources", label: "Resources" },
  { href: "/salaries", label: "Salaries" },
];

const RECRUITER_LINKS = [
  { href: "/recruiter/dashboard", label: "Recruiter dashboard" },
  { href: "/recruiter/jobs/new", label: "Post a job" },
  { href: "/pricing/recruiters", label: "Hiring packages" },
];

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const router = useRouter();
  const pathname = usePathname();
  const [recruiterOpen, setRecruiterOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setRecruiterOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    function close(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setRecruiterOpen(false);
      }
    }
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    useAuthStore.getState().logoutLocal();
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  const isRecruiter = user?.role === "recruiter";

  function renderRecruiterLink(
    link: (typeof RECRUITER_LINKS)[number],
    className: string,
    onNavigate?: () => void
  ) {
    const { href, fullNavigation } = recruiterGateHref(link.href, !!isRecruiter);
    if (fullNavigation) {
      return (
        <a key={link.href} href={href} className={className} onClick={onNavigate}>
          {link.label}
        </a>
      );
    }
    return (
      <Link key={link.href} href={href} className={className} onClick={onNavigate}>
        {link.label}
      </Link>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/80 bg-white/90 shadow-sm backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Logo priority imageClassName="h-9 max-w-[min(52vw,200px)] w-auto sm:h-11 sm:max-w-[240px]" />

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-brand-light">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {!loading && user && <NotificationsBell />}

          <div className="relative hidden sm:block" ref={menuRef}>
            <button
              type="button"
              onClick={() => setRecruiterOpen((v) => !v)}
              className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 md:flex"
            >
              For Recruiters
              <ChevronDown className="size-4" />
            </button>
            {recruiterOpen && (
              <div className="absolute right-0 z-50 mt-1 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                {RECRUITER_LINKS.map((link) =>
                  renderRecruiterLink(
                    link,
                    "block px-4 py-2.5 text-sm hover:bg-slate-50",
                    () => setRecruiterOpen(false)
                  )
                )}
              </div>
            )}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {!loading && !user && (
              <>
                <Link
                  href="/login"
                  className="rounded-lg border-2 border-brand-light px-4 py-2 text-sm font-semibold text-brand-light transition hover:bg-brand-50"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand"
                >
                  Register
                </Link>
              </>
            )}
            {!loading && user?.role === "job_seeker" && (
              <Link
                href="/seeker/messages"
                className="text-sm font-semibold text-brand-light hover:underline"
              >
                Messages
              </Link>
            )}
            {!loading && user?.role === "recruiter" && (
              <Link
                href="/recruiter/messages"
                className="text-sm font-semibold text-brand-light hover:underline"
              >
                Messages
              </Link>
            )}
            {!loading && user?.role === "job_seeker" && (
              <Link
                href="/seeker/dashboard"
                className="text-sm font-semibold text-brand-light hover:underline"
              >
                Dashboard
              </Link>
            )}
            {!loading && user?.role === "recruiter" && (
              <Link
                href="/recruiter/dashboard"
                className="text-sm font-semibold text-brand-light hover:underline"
              >
                Recruiter
              </Link>
            )}
            {!loading && user?.role === "admin" && (
              <Link
                href="/admin"
                className="text-sm font-semibold text-brand-light hover:underline"
              >
                Dashboard
              </Link>
            )}
            {!loading && user && (
              <button
                type="button"
                onClick={() => void logout()}
                className="text-sm text-slate-500 hover:text-brand-light"
              >
                Log out
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 top-[57px] z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close menu"
            onClick={closeMobile}
          />
          <div className="relative max-h-[calc(100vh-57px)] overflow-y-auto border-t border-brand-100 bg-white px-4 py-4 shadow-lg">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobile}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <p className="mt-4 px-3 text-xs font-bold uppercase tracking-wide text-slate-400">
              For Recruiters
            </p>
            <div className="mt-1 flex flex-col gap-1">
              {RECRUITER_LINKS.map((link) =>
                renderRecruiterLink(
                  link,
                  "rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand",
                  closeMobile
                )
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              {!loading && !user && (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={closeMobile}
                    className="rounded-xl border-2 border-brand-light py-3 text-center text-sm font-semibold text-brand-light"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobile}
                    className="rounded-xl bg-brand-light py-3 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
              {!loading && user?.role === "job_seeker" && (
                <>
                  <Link
                    href="/seeker/messages"
                    onClick={closeMobile}
                    className="block rounded-xl bg-brand-50 py-3 text-center text-sm font-semibold text-brand"
                  >
                    Messages
                  </Link>
                  <Link
                    href="/seeker/dashboard"
                    onClick={closeMobile}
                    className="mt-2 block rounded-xl bg-brand-50 py-3 text-center text-sm font-semibold text-brand"
                  >
                    Seeker Dashboard
                  </Link>
                </>
              )}
              {!loading && user?.role === "recruiter" && (
                <>
                  <Link
                    href="/recruiter/messages"
                    onClick={closeMobile}
                    className="block rounded-xl bg-brand-50 py-3 text-center text-sm font-semibold text-brand"
                  >
                    Messages
                  </Link>
                  <Link
                    href="/recruiter/dashboard"
                    onClick={closeMobile}
                    className="mt-2 block rounded-xl bg-brand-50 py-3 text-center text-sm font-semibold text-brand"
                  >
                    Recruiter Dashboard
                  </Link>
                </>
              )}
              {!loading && user?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={closeMobile}
                  className="block rounded-xl bg-brand-50 py-3 text-center text-sm font-semibold text-brand"
                >
                  Dashboard
                </Link>
              )}
              {!loading && user && (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="mt-2 w-full rounded-xl py-3 text-sm text-slate-500 hover:bg-slate-50"
                >
                  Log out
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
