"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";

export function AdminSetupForm() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupSecret, setSetupSecret] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/setup-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password, setupSecret }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Setup failed");
        return;
      }
      setUser(data.user);
      toast.success("Admin account created");
      router.push("/admin");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create first admin"
      subtitle="One-time setup. You need ADMIN_SETUP_SECRET from your .env file."
      footer={
        <>
          Already have an admin?{" "}
          <Link href="/login?role=admin" className="font-semibold text-brand-light hover:underline">
            Admin login
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full name" required>
          <TextInput
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <Field label="Email" required>
          <TextInput
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field label="Password" required hint="Minimum 8 characters">
          <TextInput
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <Field
          label="Setup secret"
          required
          hint="Must match ADMIN_SETUP_SECRET in your .env file"
        >
          <TextInput
            type="password"
            required
            value={setupSecret}
            onChange={(e) => setSetupSecret(e.target.value)}
            placeholder="Enter setup secret"
          />
        </Field>

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Creating…" : "Create admin"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
