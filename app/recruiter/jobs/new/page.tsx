"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(
  () =>
    import("@/components/editor/RichTextEditor").then((m) => m.RichTextEditor),
  { ssr: false, loading: () => <p className="text-sm text-slate-500">Loading editor…</p> }
);

type Cat = { _id: string; name: string };

export default function NewJobPage() {
  const router = useRouter();
  const [html, setHtml] = useState("<p>Describe the role, responsibilities, and benefits.</p>");
  const [busy, setBusy] = useState(false);
  const [categories, setCategories] = useState<Cat[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    })();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const native = e.nativeEvent as SubmitEvent;
    const submitter = native.submitter as HTMLButtonElement | null;
    const asDraft = submitter?.name === "submitDraft";
    const skills = String(fd.get("requiredSkills") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cid = fd.get("categoryId");
    const body = {
      title: fd.get("title"),
      descriptionHtml: html,
      salaryMin: Number(fd.get("salaryMin")),
      salaryMax: Number(fd.get("salaryMax")),
      location: fd.get("location"),
      requiredSkills: skills,
      experienceMinYears: Number(fd.get("experienceMinYears") || 0),
      status: asDraft ? "draft" : "pending_review",
      categoryId: cid && String(cid) ? String(cid) : null,
      jobType: fd.get("jobType") || "full_time",
    };
    try {
      const res = await fetch("/api/recruiter/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to post");
        return;
      }
      toast.success("Job saved");
      router.push("/recruiter/jobs");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Post a job</h1>
      <form onSubmit={onSubmit} className="mt-6 flex max-w-2xl flex-col gap-4">
        <label className="text-sm font-medium">
          Category
          <select
            name="categoryId"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
            defaultValue=""
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Title
          <input
            name="title"
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Job type
          <select
            name="jobType"
            defaultValue="full_time"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          >
            <option value="full_time">Full time</option>
            <option value="part_time">Part time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="remote">Remote</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Location
          <input
            name="location"
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Salary min (annual)
            <input
              type="number"
              name="salaryMin"
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
            />
          </label>
          <label className="text-sm font-medium">
            Salary max
            <input
              type="number"
              name="salaryMax"
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
            />
          </label>
        </div>
        <label className="text-sm font-medium">
          Min years experience
          <input
            type="number"
            name="experienceMinYears"
            min={0}
            defaultValue={0}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Required skills (comma separated)
          <input
            name="requiredSkills"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <div>
          <span className="text-sm font-medium">Description</span>
          <div className="mt-2">
            <RichTextEditor value={html} onChange={setHtml} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            Submit for review
          </button>
          <button
            type="submit"
            name="submitDraft"
            value="1"
            disabled={busy}
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold dark:border-slate-600"
          >
            Save draft
          </button>
        </div>
      </form>
    </div>
  );
}
