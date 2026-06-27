"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field, PrimaryButton, TextInput, fieldLabelClass } from "@/components/ui/fields";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"job_seeker" | "recruiter">("job_seeker");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Registration failed");
        return;
      }
      setUser(data.user);
      toast.success("Account created");
      if (data.user.role === "job_seeker") router.push("/seeker/profile");
      else router.push("/recruiter/company");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Join as a job seeker or recruiter and start in minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-light hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full name" required>
          <TextInput
            required
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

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

        <Field label="Password" required hint="Minimum 8 characters">
          <TextInput
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <div>
          <p className={fieldLabelClass}>I am a</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(
              [
                ["job_seeker", "Job seeker"],
                ["recruiter", "Recruiter"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  role === value
                    ? "border-brand-light bg-brand-50 text-brand"
                    : "border-slate-200 bg-white text-slate-600 hover:border-brand-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Creating…" : "Create account"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
