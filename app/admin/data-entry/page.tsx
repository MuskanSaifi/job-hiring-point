"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BypassSettingsPanel } from "@/components/admin/BypassSettingsPanel";
import { appConfirm } from "@/components/ui/AppAlert";
import { adminInput } from "@/components/dashboard/DashboardUI";
import { formatPhoneDisplay } from "@/lib/phone";

type CreatedUser = {
  userId: string;
  phone: string | null;
  name: string;
  role: string;
  email: string;
  loginMethod?: "phone_otp" | "email_password";
  temporaryPassword?: string;
};

export default function AdminDataEntryPage() {
  const [bypassActive, setBypassActive] = useState(false);
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<CreatedUser[]>([]);

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"job_seeker" | "recruiter">("job_seeker");
  const [location, setLocation] = useState("");
  const [headline, setHeadline] = useState("");
  const [skills, setSkills] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyIndustry, setCompanyIndustry] = useState("");
  const [bulkText, setBulkText] = useState(
    `# phone-or-email | name | role | location | headline | company | password
9876543210 | Raj Kumar | job_seeker | Mumbai | Software developer | |
raj@example.com | Priya Sharma | recruiter | | | Acme Pvt Ltd | TempPass123`
  );

  const loadBypass = useCallback(async () => {
    const res = await fetch("/api/admin/users/quick-create", { credentials: "include" });
    const data = await res.json();
    if (res.ok) setBypassActive(!!data.enabled);
  }, []);

  useEffect(() => {
    void loadBypass();
  }, [loadBypass]);

  async function createSingle(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim() && !email.trim()) {
      toast.error("Enter mobile number or email");
      return;
    }
    const contact = email.trim() || phone.trim();
    const ok = await appConfirm(
      "Create account?",
      `Register ${name.trim()} as ${role === "job_seeker" ? "Job Seeker" : "Recruiter"} with ${contact}?`
    );
    if (!ok) return;

    setBusy(true);
    try {
      const res = await fetch("/api/admin/users/quick-create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          password: password.trim() || undefined,
          name,
          role,
          location: location || undefined,
          headline: headline || undefined,
          skills: skills || undefined,
          experienceYears: experienceYears ? Number(experienceYears) : undefined,
          companyName: companyName || undefined,
          companyIndustry: companyIndustry || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create");
        return;
      }
      setRecent((prev) => [data.user, ...prev].slice(0, 20));
      if (data.user.temporaryPassword) {
        toast.success(
          `Created ${data.user.name}. Login: ${data.user.email} / ${data.user.temporaryPassword}`,
          { duration: 12000 }
        );
      } else {
        toast.success(`Created ${data.user.name}`);
      }
      setPhone("");
      setEmail("");
      setPassword("");
      setName("");
      setLocation("");
      setHeadline("");
      setSkills("");
      setExperienceYears("");
      setCompanyName("");
      setCompanyIndustry("");
    } finally {
      setBusy(false);
    }
  }

  async function createBulk(e: React.FormEvent) {
    e.preventDefault();
    const lineCount = bulkText.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#")).length;
    const ok = await appConfirm(
      "Bulk import?",
      `Create ${lineCount} account(s) without OTP?`
    );
    if (!ok) return;

    setBusy(true);
    try {
      const res = await fetch("/api/admin/users/quick-create?mode=bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ lines: bulkText }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Import failed");
        return;
      }
      setRecent((prev) => [...(data.created ?? []), ...prev].slice(0, 20));
      toast.success(`Created ${data.created?.length ?? 0}, failed ${data.failed?.length ?? 0}`);
      if (data.failed?.length) {
        console.warn("Bulk import failures:", data.failed);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Data entry — quick register</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create job seeker / recruiter accounts without OTP. Enable bypass below for a limited time.
        </p>
      </div>

      <BypassSettingsPanel
        onChange={(active) => {
          setBypassActive(active);
        }}
      />

      {!bypassActive ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Bypass is off. Enable it above to create accounts or use universal login OTP.
        </div>
      ) : null}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("single")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "single" ? "bg-brand-light text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
          }`}
        >
          Single user
        </button>
        <button
          type="button"
          onClick={() => setTab("bulk")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "bulk" ? "bg-brand-light text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
          }`}
        >
          Bulk import
        </button>
      </div>

      {tab === "single" ? (
        <form
          onSubmit={(e) => void createSingle(e)}
          className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${!bypassActive ? "pointer-events-none opacity-50" : ""}`}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">Mobile (optional if email set)</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className={adminInput}
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">Email (optional if mobile set)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className={adminInput}
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">
                Password (for email-only accounts — auto-generated if empty)
              </span>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, or leave blank"
                className={adminInput}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Full name *</span>
              <input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={adminInput}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Account type *</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "job_seeker" | "recruiter")}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              >
                <option value="job_seeker">Job Seeker</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Location</span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
            {role === "job_seeker" ? (
              <>
                <label className="block text-sm sm:col-span-2">
                  <span className="font-medium text-slate-700">Headline</span>
                  <input
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. React developer · 3 yrs exp"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-slate-700">Skills (comma separated)</span>
                  <input
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-slate-700">Experience (years)</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </label>
              </>
            ) : (
              <>
                <label className="block text-sm">
                  <span className="font-medium text-slate-700">Company name</span>
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Defaults to “Name's Company”"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-slate-700">Industry</span>
                  <input
                    value={companyIndustry}
                    onChange={(e) => setCompanyIndustry(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </label>
              </>
            )}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="mt-6 rounded-lg bg-brand-light px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create account (no OTP)"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => void createBulk(e)}
          className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${!bypassActive ? "pointer-events-none opacity-50" : ""}`}
        >
          <p className="text-sm text-slate-500">
            Format per line:{" "}
            <code className="rounded bg-slate-100 px-1">
              phone-or-email | name | role | location | headline | company | password
            </code>
          </p>
          <textarea
            rows={12}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="mt-4 rounded-lg bg-brand-light px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
          >
            {busy ? "Importing…" : "Bulk create accounts"}
          </button>
        </form>
      )}

      {recent.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Recently created</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {recent.map((u) => (
              <li
                key={u.userId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
              >
                <span>
                  <span className="font-semibold">{u.name}</span>{" "}
                  <span className="text-slate-500">· {u.role.replace("_", " ")}</span>
                </span>
                <span className="font-mono text-slate-600">
                  {u.loginMethod === "email_password"
                    ? u.email
                    : u.phone
                      ? formatPhoneDisplay(u.phone)
                      : u.email}
                  {u.temporaryPassword ? (
                    <span className="ml-2 text-brand-light">· pass: {u.temporaryPassword}</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
