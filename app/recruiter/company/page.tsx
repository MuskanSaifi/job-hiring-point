"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { dashboardInput } from "@/components/dashboard/DashboardUI";
import { isValidWebsiteInput } from "@/lib/website";

type CompanyForm = {
  name: string;
  description: string;
  website: string;
  industry: string;
  companySize: string;
  logoUrl: string;
};

const emptyForm: CompanyForm = {
  name: "",
  description: "",
  website: "",
  industry: "",
  companySize: "",
  logoUrl: "",
};

export default function RecruiterCompanyPage() {
  const [form, setForm] = useState<CompanyForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/recruiter/company", { credentials: "include" });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Could not load company profile");
          return;
        }
        const c = data.company ?? {};
        setForm({
          name: c.name ?? "",
          description: c.description ?? "",
          website: c.website ?? "",
          industry: c.industry ?? "",
          companySize: c.companySize ?? "",
          logoUrl: c.logoUrl ?? "",
        });
        if (c.logoUrl) setLogoPreview(c.logoUrl);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function setField<K extends keyof CompanyForm>(key: K, value: CompanyForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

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
      setField("logoUrl", data.url);
      toast.success("Logo uploaded — save company profile to keep it");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.website.trim() && !isValidWebsiteInput(form.website)) {
      toast.error("Enter a valid company website (e.g. https://company.com)");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/recruiter/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed");
        return;
      }
      const c = data.company ?? {};
      setForm({
        name: c.name ?? "",
        description: c.description ?? "",
        website: c.website ?? "",
        industry: c.industry ?? "",
        companySize: c.companySize ?? "",
        logoUrl: c.logoUrl ?? "",
      });
      if (c.logoUrl) setLogoPreview(c.logoUrl);
      toast.success("Company saved");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Loading company profile…</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Company profile</h1>
      <p className="mt-1 max-w-xl text-sm text-slate-500">
        This is your recruiter / employer page — shown on job listings. Job seekers have a separate personal profile (skills & resume).
      </p>
      <form onSubmit={onSubmit} className="mt-6 flex max-w-xl flex-col gap-4">
        <div>
          <p className="text-sm font-medium text-slate-900">Company logo</p>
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
        <label className="text-sm font-medium text-slate-900">
          Name *
          <input
            required
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            className={`mt-1 w-full font-normal ${dashboardInput}`}
          />
        </label>
        <label className="text-sm font-medium text-slate-900">
          Description
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            className={`mt-1 w-full font-normal ${dashboardInput}`}
          />
        </label>
        <label className="text-sm font-medium text-slate-900">
          Website
          <input
            type="url"
            value={form.website}
            onChange={(e) => setField("website", e.target.value)}
            placeholder="https://yourcompany.com"
            className={`mt-1 w-full font-normal ${dashboardInput}`}
          />
        </label>
        <label className="text-sm font-medium text-slate-900">
          Industry
          <input
            value={form.industry}
            onChange={(e) => setField("industry", e.target.value)}
            className={`mt-1 w-full font-normal ${dashboardInput}`}
          />
        </label>
        <label className="text-sm font-medium text-slate-900">
          Company size
          <input
            value={form.companySize}
            onChange={(e) => setField("companySize", e.target.value)}
            placeholder="e.g. 51-200"
            className={`mt-1 w-full font-normal ${dashboardInput}`}
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 py-2 font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
