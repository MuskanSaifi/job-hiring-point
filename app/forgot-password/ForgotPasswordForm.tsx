"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResetUrl(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { error?: string; message?: string; resetUrl?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Request failed");
        return;
      }
      toast.success(data.message ?? "Check your email");
      if (data.resetUrl) setResetUrl(data.resetUrl);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your email and we'll send reset instructions."
      footer={
        <>
          Remember your password?{" "}
          <Link href="/login" className="font-semibold text-brand-light hover:underline">
            Sign in
          </Link>
        </>
      }
    >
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
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </PrimaryButton>
      </form>

      {resetUrl ? (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <p className="font-semibold">Dev mode — reset link:</p>
          <Link href={resetUrl} className="mt-1 break-all font-mono text-brand-light hover:underline">
            {resetUrl}
          </Link>
        </div>
      ) : null}
    </AuthShell>
  );
}
