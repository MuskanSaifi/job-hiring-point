"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Bell, Plus, Trash2 } from "lucide-react";

type Alert = {
  _id: string;
  name: string;
  keywords: string;
  location: string;
  categorySlug: string;
  salaryMin: number | null;
  isActive: boolean;
};

export default function JobAlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    keywords: "",
    location: "",
    categorySlug: "",
    salaryMin: "",
  });

  async function load() {
    const res = await fetch("/api/seeker/job-alerts", { credentials: "include" });
    const data = await res.json();
    setAlerts(data.alerts || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createAlert(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/seeker/job-alerts", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      toast.error("Could not create alert");
      return;
    }
    toast.success("Job alert created");
    setForm({ name: "", keywords: "", location: "", categorySlug: "", salaryMin: "" });
    setShowForm(false);
    void load();
  }

  async function toggle(id: string, isActive: boolean) {
    await fetch(`/api/seeker/job-alerts/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    void load();
  }

  async function remove(id: string) {
    await fetch(`/api/seeker/job-alerts/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    toast.success("Alert deleted");
    void load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Job alerts</h1>
          <p className="mt-1 text-sm text-slate-500">
            Get notified when new jobs match your criteria — like Naukri job alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white hover:bg-brand"
        >
          <Plus className="size-4" /> Create alert
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={createAlert}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="font-semibold">New job alert</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">
              Alert name
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2"
                placeholder="e.g. React jobs in Bangalore"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Keywords
              <input
                value={form.keywords}
                onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2"
                placeholder="React, Node.js"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Location
              <input
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2"
                placeholder="Bangalore"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Min salary (₹)
              <input
                type="number"
                value={form.salaryMin}
                onChange={(e) => setForm((f) => ({ ...f, salaryMin: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white">
              Save alert
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <ul className="mt-6 flex flex-col gap-3">
        {alerts.map((a) => (
          <li
            key={a._id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 size-5 text-brand-light" />
              <div>
                <p className="font-semibold">{a.name}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {[a.keywords, a.location].filter(Boolean).join(" · ") || "All jobs"}
                </p>
                <Link
                  href={`/jobs?${new URLSearchParams({
                    ...(a.keywords ? { q: a.keywords } : {}),
                    ...(a.location ? { location: a.location } : {}),
                  }).toString()}`}
                  className="mt-1 inline-block text-sm font-medium text-brand-light hover:underline"
                >
                  View matching jobs →
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={a.isActive}
                  onChange={(e) => void toggle(a._id, e.target.checked)}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => void remove(a._id)}
                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Delete"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
        {alerts.length === 0 && !showForm ? (
          <p className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-slate-500">
            No job alerts yet. Create one to never miss a matching role.
          </p>
        ) : null}
      </ul>
    </div>
  );
}
