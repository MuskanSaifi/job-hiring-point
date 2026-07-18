"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Field, TextInput } from "@/components/ui/fields";
import { PasswordField } from "@/components/auth/PasswordField";
import type { PublicUser } from "@/lib/user-public";

export function EmailPasswordAuth({
  onSuccess,
}: {
  onSuccess: (user: PublicUser) => void;
}) {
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
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not sign in");
        return;
      }
      onSuccess(data.user);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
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
        required
        autoComplete="current-password"
        placeholder="Your password"
        value={password}
        onChange={setPassword}
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-brand-light py-3 text-sm font-bold text-white transition hover:bg-brand disabled:opacity-50"
      >
        {loading ? "Signing in…" : "Sign in with email"}
      </button>
    </form>
  );
}
