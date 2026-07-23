"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, UserCircle2 } from "lucide-react";
import { MIN_APPLY_PERCENT } from "@/lib/profile-completeness";
import type { ParsedResumeFields } from "@/lib/resume-parse";
import {
  DEGREE_OPTIONS,
  EXPERIENCE_OPTIONS,
  graduationYears,
  HEADLINE_OPTIONS,
  INSTITUTION_OPTIONS,
  SKILL_OPTIONS,
} from "@/lib/profile-form-options";
import {
  formatLocation,
  parseLocation,
  type LocationParts,
} from "@/lib/profile-location";
import { PageHeader, Panel, dashboardInput, dashboardInputInline } from "@/components/dashboard/DashboardUI";
import { LocationPicker } from "@/components/seeker/LocationPicker";
import {
  ProfileChipSelect,
  ProfileMultiChipSelect,
  ProfileNumberChipSelect,
} from "@/components/seeker/ProfileChipSelect";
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
  const [locationParts, setLocationParts] = useState<LocationParts>({
    country: "India",
    state: "",
    city: "",
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState<number | null>(null);
  const [experienceSummary, setExperienceSummary] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [education, setEducation] = useState<Edu[]>(emptyEducation());
  const [completeness, setCompleteness] = useState({ percent: 0, missing: [] as string[] });
  const [canApply, setCanApply] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  function syncFormFromProfile(p: ProfileState) {
    setHeadline(p.headline ?? "");
    setPhone(p.phone ?? "");
    setLocationParts(parseLocation(p.location));
    setSkills(p.skills ?? []);
    setExperienceYears(p.experienceYears != null ? p.experienceYears : null);
    setExperienceSummary(p.experienceSummary ?? "");
    setShowSummary(!!p.experienceSummary);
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
    if (selected.location && fields.location) {
      setLocationParts(parseLocation(fields.location));
    }
    if (selected.headline && fields.headline) setHeadline(fields.headline);
    if (selected.skills && fields.skills?.length) setSkills(fields.skills);
    if (selected.experienceYears && fields.experienceYears != null) {
      setExperienceYears(fields.experienceYears);
    }
    if (selected.experienceSummary && fields.experienceSummary) {
      setExperienceSummary(fields.experienceSummary);
      setShowSummary(true);
    }
    if (selected.education && fields.education?.length) {
      setEducation(fields.education);
    }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!headline.trim()) {
      toast.error("Select or enter your professional role");
      return;
    }

    const location = formatLocation(locationParts);
    if (!location.trim()) {
      toast.error("Select your country, state and city");
      return;
    }

    if (skills.length === 0) {
      toast.error("Add at least one skill");
      return;
    }

    if (experienceYears === null) {
      toast.error("Select your years of experience");
      return;
    }

    const educationPayload: Edu[] = [];
    for (const row of education) {
      const degree = row.degree.trim();
      const institution = row.institution.trim();
      if (degree && institution) {
        educationPayload.push({
          degree,
          institution,
          ...(row.year ? { year: row.year } : {}),
        });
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

    const body = {
      phone: phoneDigits,
      location,
      headline: headline.trim(),
      skills,
      experienceYears,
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
          ? "Profile saved — you can apply to jobs!"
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
      toast.success("Resume uploaded — use Extract details to auto-fill");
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
    <div className="space-y-6">
      <PageHeader
        title="Profile & resume"
        description="Tap to select — country defaults to India. Complete at least 60% to apply."
      />

      <div
        className={`rounded-2xl border p-5 shadow-sm ${
          canApply
            ? "border-emerald-200 bg-emerald-50/60"
            : "border-brand-100 bg-gradient-to-br from-brand-50 to-white"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {canApply ? (
              <CheckCircle2 className="size-8 text-emerald-600" />
            ) : (
              <UserCircle2 className="size-8 text-brand-light" />
            )}
            <div>
              <p className="text-sm font-semibold text-slate-800">Profile completeness</p>
              <p className="text-xs text-slate-500">
                {canApply ? "Ready to apply" : `${MIN_APPLY_PERCENT}% needed to apply`}
              </p>
            </div>
          </div>
          <span className="text-3xl font-extrabold text-brand">{completeness.percent}%</span>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-slate-100">
          <div
            className="h-full rounded-full bg-brand-light transition-all duration-500"
            style={{ width: `${completeness.percent}%` }}
          />
        </div>
        {!canApply && completeness.missing.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {completeness.missing.map((m) => (
              <span
                key={m}
                className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
              >
                {m}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <Panel title="Resume">
        <ResumeSection
          embedded
          resumeFilename={profile.resumeFilename}
          busy={busy}
          onUpload={uploadResume}
          onApplyFields={applyParsedFields}
        />
      </Panel>

      <form onSubmit={save} className="space-y-6">
        <Panel title="About you">
          <div className="space-y-6">
            <ProfileChipSelect
              label="I am a…"
              hint="Pick the role that best describes you"
              options={HEADLINE_OPTIONS}
              value={headline}
              onChange={setHeadline}
              allowCustom
              customPlaceholder="Your job title"
            />
            <label className="block text-sm">
              <span className="font-semibold text-slate-800">Mobile number</span>
              <p className="mt-0.5 text-xs text-slate-500">10-digit Indian mobile for recruiter contact</p>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  +91
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  className={`${dashboardInput.replace("mt-1", "mt-0")} pl-12`}
                />
              </div>
            </label>
          </div>
        </Panel>

        <Panel title="Location">
          <LocationPicker value={locationParts} onChange={setLocationParts} />
        </Panel>

        <Panel title="Skills & experience">
          <div className="space-y-6">
            <ProfileMultiChipSelect
              label="Your skills"
              hint="Tap to add — tap again to remove"
              options={SKILL_OPTIONS}
              selected={skills}
              onChange={setSkills}
              max={12}
            />
            <ProfileNumberChipSelect
              label="Total work experience"
              hint="Include internships and full-time roles"
              options={EXPERIENCE_OPTIONS}
              value={experienceYears}
              onChange={setExperienceYears}
            />
            {!showSummary ? (
              <button
                type="button"
                onClick={() => setShowSummary(true)}
                className="text-sm font-semibold text-brand-light hover:text-brand hover:underline"
              >
                + Add work summary (optional)
              </button>
            ) : (
              <label className="block text-sm">
                <span className="font-semibold text-slate-800">Work summary (optional)</span>
                <textarea
                  rows={4}
                  maxLength={5000}
                  value={experienceSummary}
                  onChange={(e) => setExperienceSummary(e.target.value)}
                  placeholder="Brief overview — companies, roles, achievements…"
                  className={dashboardInput}
                />
              </label>
            )}
          </div>
        </Panel>

        <Panel title="Education">
          <div className="space-y-6">
            {education.map((edu, i) => (
              <div
                key={i}
                className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4"
              >
                {education.length > 1 ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-xs font-semibold text-red-600 hover:underline"
                      onClick={() => setEducation((rows) => rows.filter((_, idx) => idx !== i))}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
                <ProfileChipSelect
                  label="Degree"
                  options={DEGREE_OPTIONS}
                  value={edu.degree}
                  onChange={(v) =>
                    setEducation((rows) =>
                      rows.map((row, idx) => (idx === i ? { ...row, degree: v } : row))
                    )
                  }
                  allowCustom
                  customPlaceholder="Your degree"
                />
                <ProfileChipSelect
                  label="College / University"
                  options={INSTITUTION_OPTIONS}
                  value={edu.institution}
                  onChange={(v) =>
                    setEducation((rows) =>
                      rows.map((row, idx) => (idx === i ? { ...row, institution: v } : row))
                    )
                  }
                  allowCustom
                  customPlaceholder="Institution name"
                />
                <label className="block text-sm">
                  <span className="font-semibold text-slate-800">Passing year</span>
                  <select
                    value={edu.year ?? ""}
                    onChange={(e) =>
                      setEducation((rows) =>
                        rows.map((row, idx) =>
                          idx === i
                            ? {
                                ...row,
                                year: e.target.value ? Number(e.target.value) : undefined,
                              }
                            : row
                        )
                      )
                    }
                    className={dashboardInputInline}
                  >
                    <option value="">Select year</option>
                    {graduationYears().map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
            <button
              type="button"
              className="text-sm font-semibold text-brand-light hover:underline"
              onClick={() => setEducation((rows) => [...rows, { degree: "", institution: "" }])}
            >
              + Add another degree
            </button>
          </div>
        </Panel>

        <div className="sticky bottom-4 z-10 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand-light py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-brand disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
