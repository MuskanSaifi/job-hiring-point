"use client";

import { useState } from "react";
import Link from "next/link";
import { Briefcase, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import {
  EXPERIENCE_OPTIONS,
  FORM_CATEGORIES,
  FormField,
  QUALIFICATION_OPTIONS,
  inputClass,
  selectClass,
} from "./form-styles";

export function CandidateApplyForm() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    city: "",
    category: "",
    experience: "",
    role: "",
    qualification: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "candidate", ...form }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Could not submit");
        return;
      }
      toast.success(data.message ?? "Application submitted!");
      setForm({
        fullName: "",
        mobile: "",
        city: "",
        category: "",
        experience: "",
        role: "",
        qualification: "",
      });
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-brand/90 p-6 shadow-xl md:p-8">
      <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-300">
        <UserRound className="size-3.5" />
        Candidate
      </div>
      <h2 className="text-2xl font-bold text-white">Apply for a job</h2>
      <p className="mt-1 text-sm text-slate-300">
        One profile. We match you to relevant openings.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <FormField label="Full name" required>
          <input
            required
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            className={inputClass}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Mobile" required>
            <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-brand-light/15">
              <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
                +91
              </span>
              <input
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={form.mobile}
                onChange={(e) =>
                  setForm((f) => ({ ...f, mobile: e.target.value.replace(/\D/g, "") }))
                }
                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm outline-none"
              />
            </div>
          </FormField>
          <FormField label="City" required>
            <input
              required
              placeholder="Indore"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Category" required>
            <select
              required
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className={selectClass}
            >
              <option value="">Select category</option>
              {FORM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Experience" required>
            <select
              required
              value={form.experience}
              onChange={(e) => setForm((f) => ({ ...f, experience: e.target.value }))}
              className={selectClass}
            >
              <option value="">Select experience</option>
              {EXPERIENCE_OPTIONS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Role you want" required>
            <input
              required
              placeholder="Staff Nurse"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className={inputClass}
            />
          </FormField>
          <FormField label="Qualification" required>
            <select
              required
              value={form.qualification}
              onChange={(e) =>
                setForm((f) => ({ ...f, qualification: e.target.value }))
              }
              className={selectClass}
            >
              <option value="">Select qualification</option>
              {QUALIFICATION_OPTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-orange-500 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-orange-600 disabled:opacity-60"
        >
          {loading ? "Submitting…" : "Apply now"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-400">
        Recruiter?{" "}
        <Link href="/hire" className="font-semibold text-orange-400 hover:underline">
          Post a hiring requirement →
        </Link>
      </p>
    </div>
  );
}

export function RecruiterRequirementForm() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: "",
    contactPerson: "",
    mobile: "",
    category: "",
    role: "",
    location: "",
    vacancies: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "recruiter", ...form }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Could not submit");
        return;
      }
      toast.success(data.message ?? "Requirement submitted!");
      setForm({
        companyName: "",
        contactPerson: "",
        mobile: "",
        category: "",
        role: "",
        location: "",
        vacancies: "",
      });
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-[#f8f4ee] p-6 shadow-xl md:p-8">
      <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-700">
        <Briefcase className="size-3.5" />
        Recruiter
      </div>
      <h2 className="text-2xl font-bold text-slate-900">Post a hiring requirement</h2>
      <p className="mt-1 text-sm text-slate-600">
        Get a screened, consent-shared shortlist.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <FormField label="Company name" required>
          <input
            required
            placeholder="Acme Pvt Ltd"
            value={form.companyName}
            onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
            className={inputClass}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Contact person" required>
            <input
              required
              value={form.contactPerson}
              onChange={(e) =>
                setForm((f) => ({ ...f, contactPerson: e.target.value }))
              }
              className={inputClass}
            />
          </FormField>
          <FormField label="Mobile" required>
            <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-brand-light/15">
              <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
                +91
              </span>
              <input
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={form.mobile}
                onChange={(e) =>
                  setForm((f) => ({ ...f, mobile: e.target.value.replace(/\D/g, "") }))
                }
                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm outline-none"
              />
            </div>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Category" required>
            <select
              required
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className={selectClass}
            >
              <option value="">Select category</option>
              {FORM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Role title" required>
            <input
              required
              placeholder="Staff Nurse / Sales Exec"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Location" required>
            <input
              required
              placeholder="Indore"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className={inputClass}
            />
          </FormField>
          <FormField label="Vacancies" required>
            <select
              required
              value={form.vacancies}
              onChange={(e) => setForm((f) => ({ ...f, vacancies: e.target.value }))}
              className={selectClass}
            >
              <option value="">Select vacancies</option>
              {["1", "2–5", "6–10", "10+"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-orange-500 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-orange-600 disabled:opacity-60"
        >
          {loading ? "Submitting…" : "Send requirement"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">
        Looking for a job?{" "}
        <Link href="/apply" className="font-semibold text-brand-light hover:underline">
          Apply as candidate →
        </Link>
      </p>
    </div>
  );
}
