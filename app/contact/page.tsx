"use client";

import { useState } from "react";
import { ContentPage } from "@/components/marketing/ContentPage";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send");
        return;
      }
      toast.success(data.message || "Message sent!");
      setForm({ name: "", email: "", subject: "", message: "" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ContentPage
      title="Contact Us"
      subtitle="We're here to help job seekers and recruiters."
    >
      <div className="not-prose grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>
              <strong>Email:</strong> support@jobhiringpoint.com
            </li>
            <li>
              <strong>Recruiters:</strong> recruiters@jobhiringpoint.com
            </li>
            <li>
              <strong>Hours:</strong> Mon–Sat, 9 AM – 6 PM IST
            </li>
          </ul>
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Send a message</h2>
          <div className="mt-4 flex flex-col gap-3">
            <input
              required
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={4}
              placeholder="Message"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-brand-light py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
            >
              {loading ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      </div>
    </ContentPage>
  );
}
