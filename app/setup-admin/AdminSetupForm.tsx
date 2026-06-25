"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";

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
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="text-2xl font-bold">Create first admin</h1>
        <p className="mt-2 text-sm text-slate-500">
          One-time setup. Requires <code className="rounded bg-slate-100 px-1">ADMIN_SETUP_SECRET</code> from your{" "}
          <code className="rounded bg-slate-100 px-1">.env</code> file.
        </p>
      </div>
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Full name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Password</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Setup secret</span>
          <input
            type="password"
            required
            value={setupSecret}
            onChange={(e) => setSetupSecret(e.target.value)}
            placeholder="Same as ADMIN_SETUP_SECRET in .env"
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand-light py-2 font-semibold text-white hover:bg-brand disabled:opacity-50"
        >
          {loading ? "Creating…" : "Create admin"}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500">
        Already have an admin?{" "}
        <Link href="/login?role=admin" className="text-blue-600 hover:underline">
          Admin login
        </Link>
      </p>
    </div>
  );
}
