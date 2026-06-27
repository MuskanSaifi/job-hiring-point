"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { profileCompleteness } from "@/lib/profile-completeness";

type Edu = { degree: string; institution: string; year?: number };

export default function SeekerProfilePage() {
  const [profile, setProfile] = useState<{
    phone?: string;
    location?: string;
    headline?: string;
    skills?: string[];
    experienceYears?: number;
    experienceSummary?: string;
    education?: Edu[];
    resumeUrl?: string;
    resumeFilename?: string;
  } | null>(null);
  const [skillsText, setSkillsText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/seeker/profile", { credentials: "include" });
      const data = await res.json();
      setProfile(data.profile);
      setSkillsText((data.profile?.skills || []).join(", "));
    })();
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const education: Edu[] = [];
    const degrees = fd.getAll("edu_degree[]") as string[];
    const insts = fd.getAll("edu_inst[]") as string[];
    degrees.forEach((d, i) => {
      if (d && insts[i]) {
        education.push({ degree: d, institution: insts[i] });
      }
    });

    const body = {
      phone: fd.get("phone"),
      location: fd.get("location"),
      headline: fd.get("headline"),
      skills: skillsText,
      experienceYears: fd.get("experienceYears"),
      experienceSummary: fd.get("experienceSummary"),
      education,
    };

    try {
      const res = await fetch("/api/seeker/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Save failed");
        return;
      }
      setProfile(data.profile);
      toast.success("Profile saved");
    } finally {
      setBusy(false);
    }
  }

  async function uploadResume(f: File) {
    setBusy(true);
    const fd = new FormData();
    fd.set("file", f);
    try {
      const res = await fetch("/api/seeker/resume", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed");
        return;
      }
      setProfile(data.profile);
      toast.success("Resume uploaded");
    } finally {
      setBusy(false);
    }
  }

  if (!profile) {
    return <p className="text-slate-500">Loading profile…</p>;
  }

  const completeness = profileCompleteness(profile);

  return (
    <div>
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="mt-4 max-w-xl rounded-xl border border-brand-100 bg-brand-50/50 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-brand">Profile completeness</span>
          <span className="font-bold text-brand">{completeness.percent}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-brand-light transition-all"
            style={{ width: `${completeness.percent}%` }}
          />
        </div>
        {completeness.missing.length > 0 ? (
          <ul className="mt-2 list-inside list-disc text-xs text-slate-600">
            {completeness.missing.slice(0, 4).map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-emerald-700">Profile is complete — great for applying!</p>
        )}
      </div>
      <form onSubmit={save} className="mt-6 flex max-w-xl flex-col gap-4">
        <label className="text-sm">
          <span className="font-medium">Headline</span>
          <input
            name="headline"
            defaultValue={profile.headline}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium">Phone</span>
          <input
            name="phone"
            defaultValue={profile.phone}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium">Location</span>
          <input
            name="location"
            defaultValue={profile.location}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium">Skills (comma separated)</span>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium">Years of experience</span>
          <input
            type="number"
            name="experienceYears"
            defaultValue={profile.experienceYears ?? 0}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium">Experience summary</span>
          <textarea
            name="experienceSummary"
            rows={4}
            defaultValue={profile.experienceSummary}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </label>

        <div className="text-sm">
          <span className="font-medium">Education</span>
          {(profile.education?.length ? profile.education : [{ degree: "", institution: "" }]).map(
            (edu, i) => (
              <div key={i} className="mt-2 grid gap-2 md:grid-cols-2">
                <input
                  name="edu_degree[]"
                  defaultValue={edu.degree}
                  placeholder="Degree"
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
                />
                <input
                  name="edu_inst[]"
                  defaultValue={edu.institution}
                  placeholder="Institution"
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
                />
              </div>
            )
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 py-2 font-semibold text-white disabled:opacity-50"
        >
          Save profile
        </button>
      </form>

      <div className="mt-10 max-w-xl">
        <h2 className="text-lg font-semibold">Resume (Cloudinary)</h2>
        <p className="mt-1 text-sm text-slate-500">
          PDF or DOC upload. Required before applying.
        </p>
        {profile.resumeUrl && (
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <a
              href="/api/seeker/resume/download"
              className="font-medium text-indigo-600 hover:underline"
            >
              Download resume ({profile.resumeFilename || "PDF"})
            </a>
            <a
              href="/api/seeker/resume/download?inline=1"
              target="_blank"
              rel="noreferrer"
              className="text-slate-600 hover:underline dark:text-slate-400"
            >
              Open in browser
            </a>
          </div>
        )}
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          disabled={busy}
          className="mt-3 block text-sm"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadResume(file);
          }}
        />
      </div>
    </div>
  );
}
