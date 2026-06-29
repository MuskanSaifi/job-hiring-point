"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { PasswordField } from "@/components/auth/PasswordField";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";
import {
  loginUrl,
  paramToRole,
  registerUrl,
  resolvePostAuthPath,
  roleLabel,
  roleToParam,
  safeRedirect,
} from "@/lib/auth-redirect";
import type { UserRole } from "@/types";

const DEMO = {
  job_seeker: { email: "seeker@demo.jobhiringpoint.com", password: "Demo@12345" },
  recruiter: { email: "recruiter@demo.jobhiringpoint.com", password: "Demo@12345" },
} as const;

type LoginFormProps = {
  defaultRole?: UserRole;
};

function roleFromPath(pathname: string | null): UserRole | null {
  if (pathname?.startsWith("/login/recruiter")) return "recruiter";
  if (pathname?.startsWith("/login/seeker")) return "job_seeker";
  return null;
}

export function LoginForm({ defaultRole }: LoginFormProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const redirect = safeRedirect(params.get("redirect"));
  const initialRole =
    defaultRole ?? roleFromPath(pathname) ?? paramToRole(params.get("role"));

  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  function switchRole(next: UserRole) {
    setRole(next);
    router.replace(loginUrl(roleToParam(next), redirect));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, expectedRole: role }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.actualRole) {
          const actual = data.actualRole as UserRole;
          toast.error(
            data.error ||
              `This account is registered as ${roleLabel(actual)}. Switch role above.`
          );
          if (actual !== role) switchRole(actual);
        } else {
          toast.error(data.error || "Login failed");
        }
        return;
      }
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      router.push(resolvePostAuthPath(data.user.role, redirect, "login"));
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    const key = role === "recruiter" ? "recruiter" : "job_seeker";
    const d = DEMO[key];
    setEmail(d.email);
    setPassword(d.password);
  }

  const registerHref = registerUrl(roleToParam(role), redirect);

  return (
    <AuthShell
      role={role}
      title="Sign in"
      subtitle={`Access your ${roleLabel(role).toLowerCase()} dashboard with email and password.`}
      footer={
        <>
          New to Job Hiring Point?{" "}
          <Link href={registerHref} className="font-semibold text-brand-light hover:underline">
            Register free
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            I am a
          </p>
          <RoleSelector value={role} onChange={switchRole} />
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Email address" required>
            <TextInput
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
          />

          <div className="flex items-center justify-between text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                defaultChecked
                className="size-4 rounded border-slate-300 text-brand-light focus:ring-brand-light"
              />
              Keep me signed in
            </label>
            <Link
              href="/forgot-password"
              className="font-semibold text-brand-light hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Signing in…" : `Sign in as ${roleLabel(role)}`}
          </PrimaryButton>
        </form>

        <div className="rounded-xl border border-slate-200 bg-slate-50/80">
          <button
            type="button"
            onClick={() => setShowDemo((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-600"
          >
            Try demo account
            <span className="text-brand-light">{showDemo ? "−" : "+"}</span>
          </button>
          {showDemo ? (
            <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
              <p>
                Email: <span className="font-mono">{DEMO[role === "recruiter" ? "recruiter" : "job_seeker"].email}</span>
              </p>
              <p className="mt-1">
                Password: <span className="font-mono">{DEMO[role === "recruiter" ? "recruiter" : "job_seeker"].password}</span>
              </p>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-2 font-semibold text-brand-light hover:underline"
              >
                Fill credentials →
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </AuthShell>
  );
}
