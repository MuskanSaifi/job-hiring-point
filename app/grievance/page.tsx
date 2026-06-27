"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ContentPage } from "@/components/marketing/ContentPage";

export default function GrievancePage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "general",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/grievance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit");
        return;
      }
      toast.success(data.message || "Grievance submitted.");
      setForm({ name: "", email: "", category: "general", description: "" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ContentPage
      title="Grievance Redressal"
      subtitle="Report issues with listings, accounts, payments, or platform misuse."
    >
      <p>
        We take complaints seriously. Use this form for disputes related to job posts,
        fraudulent listings, payment issues, or privacy concerns.
      </p>

      <form onSubmit={submit} className="not-prose mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
          />
        </div>
        <select
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          className="mt-4 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-light"
        >
          <option value="general">General complaint</option>
          <option value="fraud">Fraudulent job / recruiter</option>
          <option value="payment">Payment / billing issue</option>
          <option value="privacy">Privacy / data concern</option>
          <option value="harassment">Harassment or abuse</option>
        </select>
        <textarea
          required
          rows={5}
          placeholder="Describe your grievance in detail…"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="mt-4 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-4 rounded-xl bg-brand-light px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
        >
          {loading ? "Submitting…" : "Submit grievance"}
        </button>
      </form>

      <p className="mt-6 text-sm">
        You can also email{" "}
        <a href="mailto:grievance@jobhiringpoint.com">grievance@jobhiringpoint.com</a>.
        For urgent security issues see our <Link href="/security">Security page</Link>.
      </p>
    </ContentPage>
  );
}
