"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { appConfirm } from "@/components/ui/AppAlert";
import { useAuthStore } from "@/store/authStore";
import {
  onboardingForRole,
  roleLabel,
} from "@/lib/auth-redirect";
import type { UserRole } from "@/types";

type Eligibility = {
  currentRole: UserRole;
  targetRole: "job_seeker" | "recruiter";
  canSwitch: boolean;
  blockers: string[];
};

export function SwitchRolePanel() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (!user || (user.role !== "job_seeker" && user.role !== "recruiter")) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/switch-role", { credentials: "include" });
        const data = await res.json();
        if (!cancelled && res.ok) setEligibility(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user || (user.role !== "job_seeker" && user.role !== "recruiter")) {
    return null;
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Checking account type…</p>;
  }

  if (!eligibility) {
    return null;
  }

  async function onSwitch() {
    if (!eligibility?.canSwitch) return;
    const target = eligibility.targetRole;
    const confirmed = await appConfirm(
      "Switch account type",
      `Switch your account from ${roleLabel(eligibility.currentRole)} to ${roleLabel(target)}?\n\nYour existing data (applications, jobs, profile) will stay saved. You will see the other dashboard after switching.`,
      { confirmText: "Switch" }
    );
    if (!confirmed) return;

    setSwitching(true);
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ newRole: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not switch account type");
        if (Array.isArray(data.blockers)) {
          setEligibility((e) => (e ? { ...e, canSwitch: false, blockers: data.blockers } : e));
        }
        return;
      }
      setUser(data.user);
      toast.success(`Account switched to ${roleLabel(data.user.role)}`);
      router.push(onboardingForRole(target));
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Account type</h2>
      <p className="mt-1 text-sm text-slate-500">
        Registered as <span className="font-semibold text-brand">{roleLabel(eligibility.currentRole)}</span>.
        Wrong choice? Switch to{" "}
        <span className="font-semibold text-brand">{roleLabel(eligibility.targetRole)}</span>.
      </p>

      {eligibility.blockers.length > 0 ? (
        <ul className="mt-4 space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {eligibility.blockers.map((b) => (
            <li key={b}>• {b}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-slate-500">
          {eligibility.currentRole === "job_seeker"
            ? "Switching to Recruiter lets you post jobs. Your job applications stay saved."
            : "Switching to Job Seeker lets you apply to jobs. Close active job posts first if any."}
        </p>
      )}

      <button
        type="button"
        disabled={!eligibility.canSwitch || switching}
        onClick={() => void onSwitch()}
        className="mt-4 rounded-lg border-2 border-brand-light px-4 py-2.5 text-sm font-semibold text-brand-light hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {switching
          ? "Switching…"
          : `Switch to ${roleLabel(eligibility.targetRole)}`}
      </button>
    </div>
  );
}
