"use client";

import Link from "next/link";
import { MIN_APPLY_PERCENT } from "@/lib/profile-completeness";

export function CompleteProfileModal({
  percent,
  missing,
  onClose,
}: {
  percent: number;
  missing: string[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-brand">Complete your profile first</h3>
            <p className="mt-1 text-sm text-slate-500">
              Recruiters need more details before you apply. Reach at least {MIN_APPLY_PERCENT}%
              to continue.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-brand">Profile completeness</span>
            <span className="font-bold text-brand">{percent}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand-50">
            <div
              className="h-full rounded-full bg-brand-light transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {missing.length > 0 ? (
          <ul className="mb-5 space-y-1.5 rounded-xl border border-brand-100 bg-brand-50/60 p-3 text-sm text-slate-600">
            {missing.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="text-brand-light">•</span>
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Later
          </button>
          <Link
            href="/seeker/profile"
            className="rounded-lg bg-brand-light px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand"
          >
            Complete profile →
          </Link>
        </div>
      </div>
    </div>
  );
}
