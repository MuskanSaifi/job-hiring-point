"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { PasswordField } from "@/components/auth/PasswordField";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";
import {
  paramToRole,
  resolvePostAuthPath,
  roleLabel,
  roleToParam,
  safeRedirect,
} from "@/lib/auth-redirect";
import type { UserRole } from "@/types";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const redirect = safeRedirect(params.get("redirect"));
  const initialRole = paramToRole(params.get("role"));

  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  function switchRole(next: UserRole) {
    setRole(next);
    const sp = new URLSearchParams();
    sp.set("role", roleToParam(next));
    if (redirect) sp.set("redirect", redirect);
    router.replace(`/register?${sp.toString()}`);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedTerms) {
      toast.error("Please accept the Terms & Privacy Policy");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim(), email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          toast.error("Email already registered — try signing in");
        } else {
          toast.error(data.error || "Registration failed");
        }
        return;
      }
      setUser(data.user);
      toast.success("Welcome! Let's set up your profile.");
      router.push(resolvePostAuthPath(data.user.role, redirect, "register"));
    } finally {
      setLoading(false);
    }
  }

  const loginHref = `/login?role=${roleToParam(role)}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`;

  return (
    <AuthShell
      role={role}
      title="Create your free account"
      subtitle={
        role === "recruiter"
          ? "Post jobs, manage applicants, and hire faster — start in under 2 minutes."
          : "Build your profile, apply to jobs, and get matched — 100% free for job seekers."
      }
      footer={
        <>
          Already registered?{" "}
          <Link href={loginHref} className="font-semibold text-brand-light hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            I want to
          </p>
          <RoleSelector value={role} onChange={switchRole} />
        </div>

        <Field label="Full name" required>
          <TextInput
            required
            autoComplete="name"
            placeholder="As on your resume / ID"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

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
          label="Create password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Min. 8 characters"
          showStrength
          required
        />

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded border-slate-300 text-brand-light focus:ring-brand-light"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-semibold text-brand-light hover:underline" target="_blank">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-semibold text-brand-light hover:underline" target="_blank">
              Privacy Policy
            </Link>
          </span>
        </label>

        <PrimaryButton type="submit" disabled={loading || !acceptedTerms}>
          {loading
            ? "Creating account…"
            : role === "recruiter"
              ? "Register & post jobs"
              : "Register & find jobs"}
        </PrimaryButton>

        <p className="text-center text-xs text-slate-500">
          {role === "job_seeker"
            ? "Job seekers never pay to apply or create a profile."
            : "Free plan includes 2 active job posts. Upgrade anytime."}
        </p>
      </form>
    </AuthShell>
  );
}
