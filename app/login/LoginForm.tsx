"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";

const ROLES = [
  {
    id: "seeker",
    param: "seeker",
    label: "Job Seeker",
    demoEmail: "seeker@demo.jobhiringpoint.com",
  },
  {
    id: "employer",
    param: "employer",
    label: "Employer",
    demoEmail: "employer@demo.jobhiringpoint.com",
  },
  {
    id: "admin",
    param: "admin",
    label: "Admin",
    demoEmail: "admin@demo.jobhiringpoint.com",
  },
] as const;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const roleHint = params.get("role") || "seeker";
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const activeRole =
    ROLES.find((r) => r.param === roleHint) ?? ROLES[0];

  function selectRole(param: string) {
    const role = ROLES.find((r) => r.param === param);
    if (role) setEmail(role.demoEmail);
    router.replace(`/login?role=${param}`);
  }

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
    <AuthShell
      title="Sign in"
      subtitle={`Login as ${activeRole.label} to access your dashboard.`}
      footer={
        <>
          No account?{" "}
          <Link href="/register" className="font-semibold text-brand-light hover:underline">
            Register
          </Link>
          {" · "}
          <Link href="/setup-admin" className="hover:text-brand-light hover:underline">
            Admin setup
          </Link>
        </>
      }
    >
      <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => selectRole(r.param)}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              activeRole.param === r.param
                ? "bg-white text-brand shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" required>
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field label="Password" required>
          <TextInput
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-brand-light hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </PrimaryButton>
      </form>

      <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 text-xs text-slate-600">
        <p className="font-semibold text-brand">Demo login</p>
        <p className="mt-1">
          Email: <span className="font-mono">{activeRole.demoEmail}</span>
        </p>
        <p>
          Password: <span className="font-mono">Demo@12345</span>
        </p>
      </div>
    </AuthShell>
  );
}
