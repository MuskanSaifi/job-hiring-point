"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

function ContactFormInner() {
  const params = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const subject = params.get("subject");
    if (subject) setForm((current) => ({ ...current, subject }));
  }, [params]);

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
    <div className="not-prose grid gap-8 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Get in touch</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
          <li>
            <strong>Email:</strong>{" "}
            <a href="mailto:info@jobhiringpoint.com" className="font-medium text-brand-light">
              info@jobhiringpoint.com
            </a>
          </li>
          <li>
            <strong>Hours:</strong> Monday to Saturday, 9 AM – 6 PM IST
          </li>
          <li>
            <strong>Office:</strong> Plot No. G-20, Office No. 111, Sector 63, Gautam Budh
            Nagar, Noida, Uttar Pradesh 201301, India
          </li>
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          For a listing or chat complaint, use the{" "}
          <Link href="/grievance" className="font-medium text-brand-light">
            grievance form
          </Link>
          . To close an account, use{" "}
          <Link href="/delete-account" className="font-medium text-brand-light">
            Delete account
          </Link>
          .
        </p>
      </div>
      <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Send a message</h2>
        <div className="mt-4 flex flex-col gap-3">
          <input
            required
            aria-label="Your name"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            aria-label="Email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            aria-label="Subject"
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={4}
            aria-label="Message"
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
  );
}

export function ContactForm() {
  return (
    <Suspense fallback={null}>
      <ContactFormInner />
    </Suspense>
  );
}
