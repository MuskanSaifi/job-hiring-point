"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function EmployerCompanyPage() {
  const [company, setCompany] = useState<Record<string, string> | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/employer/company", { credentials: "include" });
      const data = await res.json();
      setCompany(data.company ?? {});
    })();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    try {
      const res = await fetch("/api/employer/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed");
        return;
      }
      setCompany(data.company);
      toast.success("Company saved");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Company profile</h1>
      <form onSubmit={onSubmit} className="mt-6 flex max-w-xl flex-col gap-4">
        <label className="text-sm font-medium">
          Name *
          <input
            name="name"
            required
            defaultValue={company?.name}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Description
          <textarea
            name="description"
            rows={4}
            defaultValue={company?.description}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Website
          <input
            name="website"
            defaultValue={company?.website}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Industry
          <input
            name="industry"
            defaultValue={company?.industry}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Company size
          <input
            name="companySize"
            defaultValue={company?.companySize}
            placeholder="e.g. 51-200"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 py-2 font-semibold text-white disabled:opacity-50"
        >
          Save
        </button>
      </form>
    </div>
  );
}
