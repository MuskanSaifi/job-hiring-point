"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { NotificationsBell } from "@/components/NotificationsBell";
import { Logo } from "@/components/Logo";

export function Navbar() {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const [employerOpen, setEmployerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setEmployerOpen(false);
      }
    }
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    useAuthStore.getState().logoutLocal();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <Logo priority />

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
          <Link href="/jobs" className="transition hover:text-blue-600">
            Find Jobs
          </Link>
          <Link href="/jobs" className="transition hover:text-blue-600">
            Companies
          </Link>
          <span className="cursor-default text-slate-400" title="Coming soon">
            Career Tips
          </span>
          <span className="cursor-default text-slate-400" title="Coming soon">
            Resources
          </span>
          <span className="cursor-default text-slate-400" title="Coming soon">
            Salaries
          </span>
        </nav>

        <div className="flex items-center gap-2">
          {!loading && user && <NotificationsBell />}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setEmployerOpen((v) => !v)}
              className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:flex"
            >
              For Employers
              <ChevronDown className="size-4" />
            </button>
            {employerOpen && (
              <div className="absolute right-0 z-50 mt-1 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                <Link
                  href="/employer/dashboard"
                  className="block px-4 py-2.5 text-sm hover:bg-slate-50"
                  onClick={() => setEmployerOpen(false)}
                >
                  Employer dashboard
                </Link>
                <Link
                  href="/employer/jobs/new"
                  className="block px-4 py-2.5 text-sm hover:bg-slate-50"
                  onClick={() => setEmployerOpen(false)}
                >
                  Post a job
                </Link>
                <Link
                  href="/employer/subscription"
                  className="block px-4 py-2.5 text-sm hover:bg-slate-50"
                  onClick={() => setEmployerOpen(false)}
                >
                  Pricing
                </Link>
              </div>
            )}
          </div>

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
              href="/seeker/dashboard"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Dashboard
            </Link>
          )}
          {!loading && user?.role === "employer" && (
            <Link
              href="/employer/dashboard"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Employer
            </Link>
          )}
          {!loading && user?.role === "admin" && (
            <Link
              href="/admin"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Admin
            </Link>
          )}
          {!loading && user && (
            <button
              type="button"
              onClick={() => void logout()}
              className="text-sm text-slate-500 hover:text-blue-600"
            >
              Log out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
