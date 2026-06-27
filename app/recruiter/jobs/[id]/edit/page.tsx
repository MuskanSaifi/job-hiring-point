"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";
import { FeatureJobCheckout } from "@/components/recruiter/FeatureJobCheckout";

const RichTextEditor = dynamic(
  () =>
    import("@/components/editor/RichTextEditor").then((m) => m.RichTextEditor),
  { ssr: false, loading: () => <p className="text-sm text-slate-500">Loading editor…</p> }
);

export default function EditJobPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [html, setHtml] = useState("");
  const [initial, setInitial] = useState<Record<string, string | number> | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>(
    []
  );

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/recruiter/jobs/${id}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Not found");
        router.push("/recruiter/jobs");
        return;
      }
      const j = data.job;
      setInitial({
        title: j.title,
        location: j.location,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        experienceMinYears: j.experienceMinYears,
        requiredSkills: (j.requiredSkills || []).join(", "),
        categoryId: j.categoryId ? String(j.categoryId) : "",
      });
      setHtml(j.descriptionHtml || "");
    })();
  }, [id, router]);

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
    };
    try {
      const res = await fetch(`/api/recruiter/jobs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Update failed");
        return;
      }
      toast.success("Job updated");
      router.push("/recruiter/jobs");
    } finally {
      setBusy(false);
    }
  }

  if (!initial) {
    return <p className="text-slate-500">Loading…</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Edit job</h1>
      <form onSubmit={onSubmit} className="mt-6 flex max-w-2xl flex-col gap-4">
        <label className="text-sm font-medium">
          Category
          <select
            name="categoryId"
            key={String(initial.categoryId)}
            defaultValue={String(initial.categoryId || "")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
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
            defaultValue={initial.title}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Location
          <input
            name="location"
            required
            defaultValue={initial.location}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Salary min
            <input
              type="number"
              name="salaryMin"
              required
              defaultValue={initial.salaryMin}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
            />
          </label>
          <label className="text-sm font-medium">
            Salary max
            <input
              type="number"
              name="salaryMax"
              required
              defaultValue={initial.salaryMax}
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
            defaultValue={initial.experienceMinYears}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm font-medium">
          Required skills
          <input
            name="requiredSkills"
            defaultValue={initial.requiredSkills}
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
            disabled={busy}
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold dark:border-slate-600"
          >
            Save draft
          </button>
        </div>
      </form>
      <FeatureJobCheckout jobId={id} />
    </div>
  );
}
