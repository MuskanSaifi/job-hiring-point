"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ContentPage } from "@/components/marketing/ContentPage";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";

export default function SettingsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <ContentPage title="Account settings" subtitle="Sign in to manage your account.">
        <p className="text-sm text-slate-600">
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="font-semibold text-brand-light hover:underline"
          >
            Sign in
          </button>
        </p>
      </ContentPage>
    );
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update password");
        return;
      }
      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ContentPage title="Account settings" subtitle={`Signed in as ${user.email}`}>
      <div className="not-prose max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Change password</h2>
        <form onSubmit={changePassword} className="mt-4 flex flex-col gap-3">
          <input
            type="password"
            required
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (min 8 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-brand-light py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
          >
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </ContentPage>
  );
}
