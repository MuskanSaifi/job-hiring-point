"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";
import { safeRedirect } from "@/lib/auth-redirect";

export function AdminLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const redirect = safeRedirect(params.get("redirect")) ?? "/admin";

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
        toast.error(data.error || "Admin login failed");
        return;
      }
      if (data.user.role !== "admin") {
        toast.error("This account is not an admin.");
        return;
      }
      setUser(data.user);
      toast.success("Welcome, Admin");
      router.push(redirect.startsWith("/admin") ? redirect : "/admin");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      role="admin"
      title="Admin sign in"
      subtitle="Staff only — use your admin email and password. Job seekers and recruiters sign in with mobile OTP."
      footer={
        <>
          Not an admin?{" "}
          <Link href="/login/seeker" className="font-semibold text-brand-light hover:underline">
            Job seeker login
          </Link>
          {" · "}
          <Link href="/login/recruiter" className="font-semibold text-brand-light hover:underline">
            Recruiter login
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Admin email" required>
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="admin@jobhiringpoint.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <PasswordField
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="Enter admin password"
          required
        />

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in to admin panel"}
        </PrimaryButton>
      </form>

      <p className="mt-4 text-center text-xs text-slate-400">
        This page is not linked publicly. Authorized personnel only.
      </p>
    </AuthShell>
  );
}
