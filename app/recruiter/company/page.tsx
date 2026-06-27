"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function RecruiterCompanyPage() {
  const [company, setCompany] = useState<Record<string, string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/recruiter/company", { credentials: "include" });
      const data = await res.json();
      setCompany(data.company ?? {});
      if (data.company?.logoUrl) setLogoPreview(data.company.logoUrl);
    })();
  }, []);

  async function uploadLogo(f: File) {
    setBusy(true);
    const fd = new FormData();
    fd.set("file", f);
    try {
      const res = await fetch("/api/recruiter/company/logo", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed");
        return;
      }
      setLogoPreview(data.url);
      setCompany((c) => ({ ...c, logoUrl: data.url }));
      toast.success("Logo uploaded — save company profile to keep it");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    if (company?.logoUrl) body.logoUrl = company.logoUrl;
    try {
      const res = await fetch("/api/recruiter/company", {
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
        <div>
          <p className="text-sm font-medium">Company logo</p>
          <div className="mt-2 flex items-center gap-4">
            {logoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoPreview} alt="Logo" className="size-16 rounded-xl border object-cover" />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">
                No logo
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadLogo(f);
              }}
              className="text-sm"
            />
          </div>
        </div>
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
