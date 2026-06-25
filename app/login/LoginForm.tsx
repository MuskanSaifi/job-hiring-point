"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const roleHint = params.get("role");
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Login failed");
        return;
      }
      setUser(data.user);
      toast.success("Welcome back");
      if (data.user.role === "job_seeker") router.push("/seeker/dashboard");
      else if (data.user.role === "employer") router.push("/employer/dashboard");
      else if (data.user.role === "admin") router.push("/admin");
      else router.push("/");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="text-2xl font-bold">Sign in</h1>
        {roleHint && (
          <p className="mt-1 text-sm text-slate-500">
            After login you will access the{" "}
            <span className="font-medium">{roleHint}</span> area.
          </p>
        )}
        {roleHint === "admin" && (
          <p className="mt-2 text-sm text-slate-600">
            Use your admin email and password. Demo seed account:{" "}
            <span className="font-mono text-xs">admin@example.com</span> /{" "}
            <span className="font-mono text-xs">Demo@12345</span> (if you ran{" "}
            <code className="rounded bg-slate-100 px-1">npm run seed</code>).
          </p>
        )}
      </div>
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand-light py-2 font-semibold text-white hover:bg-brand disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500">
        No account?{" "}
        <Link href="/register" className="text-brand-light hover:underline">
          Register
        </Link>
        {" · "}
        <Link href="/login?role=admin" className="text-blue-600 hover:underline">
          Admin login
        </Link>
        {" · "}
        <Link href="/setup-admin" className="text-slate-500 hover:underline">
          First-time admin setup
        </Link>
      </p>
    </div>
  );
}
