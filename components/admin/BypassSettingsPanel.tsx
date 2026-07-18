"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

type RegistrationPolicy = {
  phoneRequiredOnRegister: boolean;
  websiteRequiredOnRecruiterRegister: boolean;
};

type BypassSettings = {
  enabled: boolean;
  active: boolean;
  expiresAt: string | null;
  bypassOtps: string[];
  phoneRequiredOnRegister: boolean;
  websiteRequiredOnRecruiterRegister?: boolean;
  note: string;
  source: "admin" | "env" | "development" | "off";
  updatedAt: string | null;
};

const DURATIONS = [
  { label: "2 hours", hours: 2 },
  { label: "4 hours", hours: 4 },
  { label: "8 hours", hours: 8 },
  { label: "24 hours", hours: 24 },
  { label: "3 days", hours: 72 },
  { label: "7 days", hours: 168 },
];

function readPhoneRequired(settings: RegistrationPolicy | null | undefined) {
  return settings?.phoneRequiredOnRegister !== false;
}

function readWebsiteRequired(settings: RegistrationPolicy | null | undefined) {
  return settings?.websiteRequiredOnRecruiterRegister === true;
}

export function BypassSettingsPanel({
  onChange,
}: {
  onChange?: (active: boolean) => void;
}) {
  const [settings, setSettings] = useState<BypassSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingBypass, setSavingBypass] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [durationHours, setDurationHours] = useState(4);
  const [bypassOtps, setBypassOtps] = useState("000000,999999");
  const [phoneRequired, setPhoneRequired] = useState(true);
  const [savedPhoneRequired, setSavedPhoneRequired] = useState(true);
  const [websiteRequired, setWebsiteRequired] = useState(false);
  const [savedWebsiteRequired, setSavedWebsiteRequired] = useState(false);
  const [note, setNote] = useState("");
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const policyDirtyRef = useRef(false);
  const savingPolicyRef = useRef(false);

  const applyPolicyFromSettings = useCallback((next: RegistrationPolicy | null) => {
    if (!next) return;
    const phone = readPhoneRequired(next);
    const website = readWebsiteRequired(next);
    setPhoneRequired(phone);
    setSavedPhoneRequired(phone);
    setWebsiteRequired(website);
    setSavedWebsiteRequired(website);
    policyDirtyRef.current = false;
  }, []);

  const load = useCallback(async () => {
    try {
      const [bypassRes, policyRes] = await Promise.all([
        fetch("/api/admin/bypass-settings", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/admin/registration-policy", {
          credentials: "include",
          cache: "no-store",
        }),
      ]);
      const bypassData = await bypassRes.json();
      const policyData = await policyRes.json();
      if (!bypassRes.ok) return;

      setSettings(bypassData.settings);
      setBypassOtps(bypassData.settings.bypassOtps.join(", "));
      setNote(bypassData.settings.note ?? "");
      onChangeRef.current?.(bypassData.settings.active);

      if (!policyDirtyRef.current && !savingPolicyRef.current) {
        applyPolicyFromSettings(policyRes.ok ? policyData : null);
      }
    } finally {
      setLoading(false);
    }
  }, [applyPolicyFromSettings]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveBypass(enabled: boolean) {
    setSavingBypass(true);
    try {
      const res = await fetch("/api/admin/bypass-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          enabled,
          durationHours: enabled ? durationHours : undefined,
          bypassOtps,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save bypass settings");
        return;
      }
      setSettings(data.settings);
      onChangeRef.current?.(data.settings.active);
      toast.success(enabled ? "Bypass enabled" : "Bypass disabled");
    } finally {
      setSavingBypass(false);
    }
  }

  async function saveRegistrationPolicy() {
    setSavingPolicy(true);
    savingPolicyRef.current = true;
    policyDirtyRef.current = true;

    try {
      const res = await fetch("/api/admin/registration-policy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          phoneRequiredOnRegister: phoneRequired,
          websiteRequiredOnRecruiterRegister: websiteRequired,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save registration policy");
        setPhoneRequired(savedPhoneRequired);
        setWebsiteRequired(savedWebsiteRequired);
        policyDirtyRef.current = false;
        return;
      }

      const savedPhone = readPhoneRequired(data);
      const savedWebsite = readWebsiteRequired(data);
      setPhoneRequired(savedPhone);
      setSavedPhoneRequired(savedPhone);
      setWebsiteRequired(savedWebsite);
      setSavedWebsiteRequired(savedWebsite);
      policyDirtyRef.current = false;
      toast.success("Registration policy saved");
    } catch {
      toast.error("Network error — could not save");
      setPhoneRequired(savedPhoneRequired);
      setWebsiteRequired(savedWebsiteRequired);
      policyDirtyRef.current = false;
    } finally {
      savingPolicyRef.current = false;
      setSavingPolicy(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Loading bypass settings…
      </div>
    );
  }

  if (!settings) return null;

  const envLocked = settings.source === "env" || settings.source === "development";
  const policyDirty =
    phoneRequired !== savedPhoneRequired || websiteRequired !== savedWebsiteRequired;
  const saving = savingBypass || savingPolicy;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Bypass settings</h2>
          <p className="mt-1 text-sm text-slate-500">
            Temporarily allow data entry & universal login OTP. Auto-off when timer ends.
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            settings.active
              ? "bg-emerald-100 text-emerald-800"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {settings.active ? "ACTIVE" : "OFF"}
        </span>
      </div>

      {settings.active && settings.expiresAt ? (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Expires:{" "}
          <strong>{new Date(settings.expiresAt).toLocaleString("en-IN")}</strong>
        </p>
      ) : null}

      {envLocked ? (
        <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand">
          Bypass is controlled by server env ({settings.source}). Admin toggle is not used.
          {settings.bypassOtps.length ? (
            <>
              {" "}
              OTP: <span className="font-mono font-bold">{settings.bypassOtps.join(", ")}</span>
            </>
          ) : null}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Duration (when enabling)</span>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                disabled={settings.active}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 disabled:bg-slate-50"
              >
                {DURATIONS.map((d) => (
                  <option key={d.hours} value={d.hours}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">Bypass OTP codes (6 digits, comma separated)</span>
              <input
                value={bypassOtps}
                onChange={(e) => setBypassOtps(e.target.value)}
                placeholder="000000,999999"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">Note (optional)</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Data entry batch — 17 Jul"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {!settings.active ? (
              <button
                type="button"
                disabled={savingBypass}
                onClick={() => void saveBypass(true)}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {savingBypass ? "Saving…" : `Enable for ${durationHours}h`}
              </button>
            ) : (
              <button
                type="button"
                disabled={savingBypass}
                onClick={() => void saveBypass(false)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {savingBypass ? "Saving…" : "Disable now"}
              </button>
            )}
            {settings.active ? (
              <button
                type="button"
                disabled={savingBypass}
                onClick={() => void saveBypass(true)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Extend {durationHours}h
              </button>
            ) : null}
          </div>
        </>
      )}

      {settings.active && settings.bypassOtps.length ? (
        <p className="mt-4 text-sm text-slate-600">
          OTP bypass (register & login, email or mobile):{" "}
          <span className="font-mono font-bold text-brand">{settings.bypassOtps.join(", ")}</span>
        </p>
      ) : null}

      <div className="mt-6 border-t border-slate-200 pt-6">
        <h3 className="text-sm font-bold text-slate-900">Registration policy</h3>
        <p className="mt-1 text-sm text-slate-500">
          Control mobile OTP on register and company website for recruiter sign-up.
        </p>
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={phoneRequired}
            disabled={savingPolicy}
            onChange={(e) => {
              policyDirtyRef.current = true;
              setPhoneRequired(e.target.checked);
            }}
            className="mt-1 size-4 rounded border-slate-300 text-brand-light focus:ring-brand-light disabled:opacity-50"
          />
          <span className="text-sm text-slate-700">
            <strong>Mobile mandatory on register</strong>
            <span className="mt-0.5 block text-slate-500">
              When off, users can register with email only and skip mobile number.
            </span>
          </span>
        </label>
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={websiteRequired}
            disabled={savingPolicy}
            onChange={(e) => {
              policyDirtyRef.current = true;
              setWebsiteRequired(e.target.checked);
            }}
            className="mt-1 size-4 rounded border-slate-300 text-brand-light focus:ring-brand-light disabled:opacity-50"
          />
          <span className="text-sm text-slate-700">
            <strong>Company website mandatory for recruiter register</strong>
            <span className="mt-0.5 block text-slate-500">
              When off, recruiters can skip website during sign-up and add it later in profile.
            </span>
          </span>
        </label>
        <p className="mt-2 text-xs font-semibold text-slate-600">
          Saved on server:{" "}
          <span className={savedPhoneRequired ? "text-amber-700" : "text-emerald-700"}>
            {savedPhoneRequired ? "Mobile required" : "Mobile optional"}
          </span>
          {" · "}
          <span className={savedWebsiteRequired ? "text-amber-700" : "text-emerald-700"}>
            {savedWebsiteRequired ? "Recruiter website required" : "Recruiter website optional"}
          </span>
          {policyDirty ? (
            <span className="ml-2 text-brand-light">· unsaved changes</span>
          ) : null}
        </p>
        <button
          type="button"
          disabled={savingPolicy || !policyDirty}
          onClick={() => void saveRegistrationPolicy()}
          className="mt-3 rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
        >
          {savingPolicy ? "Saving…" : "Save registration policy"}
        </button>
      </div>
    </div>
  );
}
