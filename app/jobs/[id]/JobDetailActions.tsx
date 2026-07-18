"use client";

import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import { appConfirm } from "@/components/ui/AppAlert";
import { useEffect, useState } from "react";
import Link from "next/link";
import { loginUrl } from "@/lib/auth-redirect";
import { CompleteProfileModal } from "@/components/seeker/CompleteProfileModal";

export function JobDetailActions({ jobId }: { jobId: string }) {
  const user = useAuthStore((s) => s.user);
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showProfileGate, setShowProfileGate] = useState(false);
  const [profilePercent, setProfilePercent] = useState(0);
  const [profileMissing, setProfileMissing] = useState<string[]>([]);
  const [coverLetter, setCoverLetter] = useState("");

  useEffect(() => {
    if (!user || user.role !== "job_seeker") return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/jobs/${jobId}/seeker-state`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!cancelled && res.ok) {
        setApplied(!!data.applied);
        setApplicationStatus(data.status);
        setApplicationId(data.applicationId);
        setSaved(!!data.saved);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [jobId, user]);

  async function checkProfileAndApply() {
    const res = await fetch("/api/seeker/profile", { credentials: "include" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not load profile");
      return;
    }
    if (!data.canApply?.allowed) {
      setProfilePercent(data.canApply?.percent ?? data.completeness?.percent ?? 0);
      setProfileMissing(data.canApply?.missing ?? data.completeness?.missing ?? []);
      setShowProfileGate(true);
      return;
    }
    setShowApplyModal(true);
  }

  async function apply() {
    setBusy(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ coverLetter }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.profileIncomplete) {
          setProfilePercent(data.percent ?? 0);
          setProfileMissing(data.missing ?? []);
          setShowProfileGate(true);
          setShowApplyModal(false);
          return;
        }
        toast.error(data.error || "Could not apply");
        return;
      }
      setApplied(true);
      setApplicationStatus("applied");
      setShowApplyModal(false);
      toast.success("Application sent");
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    if (!applicationId) return;
    const confirmed = await appConfirm(
      "Withdraw application",
      "Withdraw this application?",
      { confirmText: "Withdraw", destructive: true }
    );
    if (!confirmed) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/seeker/applications/${applicationId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not withdraw");
        return;
      }
      setApplied(false);
      setApplicationStatus("withdrawn");
      toast.success("Application withdrawn");
    } finally {
      setBusy(false);
    }
  }

  async function toggleSave() {
    setBusy(true);
    try {
      if (saved) {
        await fetch(`/api/seeker/saved-jobs/${jobId}`, {
          method: "DELETE",
          credentials: "include",
        });
        setSaved(false);
        toast.success("Removed from saved");
      } else {
        const res = await fetch("/api/seeker/saved-jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ jobId }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Could not save");
          return;
        }
        setSaved(true);
        toast.success("Job saved");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!user || user.role !== "job_seeker") {
    return (
      <p className="mt-6 text-sm text-slate-500">
        <Link
          href={loginUrl("seeker", `/jobs/${jobId}`)}
          className="text-brand-light hover:underline"
        >
          Sign in as a job seeker
        </Link>{" "}
        to apply or save this job.
      </p>
    );
  }

  const statusLabel = applicationStatus?.replace(/_/g, " ");

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {applied ? (
          <>
            <span className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              Applied · {statusLabel}
            </span>
            {applicationStatus === "applied" || applicationStatus === "shortlisted" ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void withdraw()}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Withdraw
              </button>
            ) : null}
          </>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => void checkProfileAndApply()}
            className="rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
          >
            Apply now
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => void toggleSave()}
          className={`rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
            saved
              ? "border-brand-200 bg-brand-50 text-brand"
              : "border-slate-300 hover:bg-slate-50"
          }`}
        >
          {saved ? "Saved ✓" : "Save job"}
        </button>
        {!applied && (
          <Link
            href="/seeker/profile"
            className="text-xs text-slate-500 hover:text-brand-light hover:underline"
          >
            Complete profile to apply (60%+ required)
          </Link>
        )}
      </div>

      {showProfileGate ? (
        <CompleteProfileModal
          percent={profilePercent}
          missing={profileMissing}
          onClose={() => setShowProfileGate(false)}
        />
      ) : null}

      {showApplyModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Apply for this job</h3>
            <p className="mt-1 text-sm text-slate-500">
              Optional cover letter to stand out
            </p>
            <textarea
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Why are you a good fit?"
              className="mt-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void apply()}
                className="rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
              >
                {busy ? "Sending…" : "Submit application"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
