"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MIN_APPLY_PERCENT } from "@/lib/profile-completeness";
import type { ParsedResumeFields } from "@/lib/resume-parse";
import { dashboardInput, dashboardInputInline } from "@/components/dashboard/DashboardUI";
import { ResumeSection } from "@/components/seeker/ResumeSection";

type Edu = { degree: string; institution: string; year?: number };

type ProfileState = {
  phone?: string;
  location?: string;
  headline?: string;
  skills?: string[];
  experienceYears?: number | null;
  experienceSummary?: string;
  education?: Edu[];
  resumeUrl?: string;
  resumeFilename?: string;
};

function emptyEducation(): Edu[] {
  return [{ degree: "", institution: "" }];
}

export default function SeekerProfilePage() {
  const [profile, setProfile] = useState<ProfileState | null>(null);
  const [headline, setHeadline] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [education, setEducation] = useState<Edu[]>(emptyEducation());
  const [completeness, setCompleteness] = useState({ percent: 0, missing: [] as string[] });
  const [canApply, setCanApply] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  function syncFormFromProfile(p: ProfileState) {
    setHeadline(p.headline ?? "");
    setPhone(p.phone ?? "");
    setLocation(p.location ?? "");
    setSkillsText((p.skills ?? []).join(", "));
    setExperienceYears(
      p.experienceYears != null && p.experienceYears !== undefined
        ? String(p.experienceYears)
        : ""
    );
    setExperienceSummary(p.experienceSummary ?? "");
    setEducation(p.education?.length ? p.education : emptyEducation());
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/seeker/profile", { credentials: "include" });
        const data = await res.json();
        if (!res.ok) {
          setLoadError(data.error || "Could not load profile");
          return;
        }
        setProfile(data.profile);
        syncFormFromProfile(data.profile);
        setCompleteness(data.completeness ?? { percent: 0, missing: [] });
        setCanApply(!!data.canApply?.allowed);
      } catch {
        setLoadError("Could not load profile");
      }
    })();
  }, []);

  function applyParsedFields(
    fields: ParsedResumeFields,
    selected: Record<string, boolean>
  ) {
    if (selected.phone && fields.phone) setPhone(fields.phone);
    if (selected.location && fields.location) setLocation(fields.location);
    if (selected.headline && fields.headline) setHeadline(fields.headline);
    if (selected.skills && fields.skills?.length) {
      setSkillsText(fields.skills.join(", "));
    }
    if (selected.experienceYears && fields.experienceYears != null) {
      setExperienceYears(String(fields.experienceYears));
    }
    if (selected.experienceSummary && fields.experienceSummary) {
      setExperienceSummary(fields.experienceSummary);
    }
    if (selected.education && fields.education?.length) {
      setEducation(fields.education);
    }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const educationPayload: Edu[] = [];
    for (const row of education) {
      const degree = row.degree.trim();
      const institution = row.institution.trim();
      if (degree && institution) {
        educationPayload.push({ degree, institution, ...(row.year ? { year: row.year } : {}) });
      } else if (degree || institution) {
        toast.error("Each education entry needs both degree and institution");
        return;
      }
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length > 0 && phoneDigits.length !== 10) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }

    const expParsed = experienceYears.trim() === "" ? null : Number(experienceYears);
    if (
      expParsed !== null &&
      (Number.isNaN(expParsed) || expParsed < 0 || expParsed > 60)
    ) {
      toast.error("Experience years must be between 0 and 60");
      return;
    }

    const body = {
      phone,
      location: location.trim(),
      headline: headline.trim(),
      skills: skillsText,
      experienceYears: expParsed,
      experienceSummary: experienceSummary.trim(),
      education: educationPayload,
    };

    setBusy(true);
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
      syncFormFromProfile(data.profile);
      setCompleteness(data.completeness ?? { percent: 0, missing: [] });
      setCanApply(!!data.canApply?.allowed);
      toast.success(
        data.canApply?.allowed
          ? "Profile saved — you can apply to jobs"
          : `Profile saved (${data.canApply?.percent ?? 0}% — need ${MIN_APPLY_PERCENT}% to apply)`
      );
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
      const profileRes = await fetch("/api/seeker/profile", { credentials: "include" });
      const profileData = await profileRes.json();
      if (profileRes.ok) {
        setCompleteness(profileData.completeness ?? { percent: 0, missing: [] });
        setCanApply(!!profileData.canApply?.allowed);
      }
      toast.success("Resume uploaded — use Extract details to fill your profile");
    } finally {
      setBusy(false);
    }
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {loadError}
      </div>
    );
  }

  if (!profile) {
    return <p className="text-slate-500">Loading profile…</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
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
        {canApply ? (
          <p className="mt-2 text-xs text-emerald-700">
            Profile is ready — you can apply to jobs!
          </p>
        ) : completeness.missing.length > 0 ? (
          <ul className="mt-2 list-inside list-disc text-xs text-slate-600">
            {completeness.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : null}
      </div>

      <ResumeSection
        resumeFilename={profile.resumeFilename}
        busy={busy}
        onUpload={uploadResume}
        onApplyFields={applyParsedFields}
      />

      <form onSubmit={save} className="mt-8 flex max-w-xl flex-col gap-4">
        <label className="text-sm">
          <span className="font-medium text-slate-800">Headline</span>
          <input
            name="headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={200}
            className={dashboardInput}
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-800">Phone</span>
          <input
            name="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile"
            className={dashboardInput}
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-800">Location</span>
          <input
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            maxLength={200}
            className={dashboardInput}
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-800">Skills (comma separated)</span>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            maxLength={500}
            className={dashboardInput}
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-800">Years of experience</span>
          <input
            type="number"
            name="experienceYears"
            min={0}
            max={60}
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            className={dashboardInput}
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-800">Experience summary</span>
          <textarea
            name="experienceSummary"
            rows={4}
            maxLength={5000}
            value={experienceSummary}
            onChange={(e) => setExperienceSummary(e.target.value)}
            className={dashboardInput}
          />
        </label>

        <div className="text-sm">
          <span className="font-medium text-slate-800">Education</span>
          {education.map((edu, i) => (
            <div key={i} className="mt-2 grid gap-2 md:grid-cols-2">
              <input
                value={edu.degree}
                onChange={(e) =>
                  setEducation((rows) =>
                    rows.map((row, idx) =>
                      idx === i ? { ...row, degree: e.target.value } : row
                    )
                  )
                }
                placeholder="Degree"
                maxLength={200}
                className={dashboardInputInline}
              />
              <input
                value={edu.institution}
                onChange={(e) =>
                  setEducation((rows) =>
                    rows.map((row, idx) =>
                      idx === i ? { ...row, institution: e.target.value } : row
                    )
                  )
                }
                placeholder="Institution"
                maxLength={200}
                className={dashboardInputInline}
              />
            </div>
          ))}
          <button
            type="button"
            className="mt-2 text-xs font-semibold text-brand-light hover:underline"
            onClick={() => setEducation((rows) => [...rows, { degree: "", institution: "" }])}
          >
            + Add education row
          </button>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand-light py-2 font-semibold text-white hover:bg-brand disabled:opacity-50"
        >
          Save profile
        </button>
      </form>
    </div>
  );
}
