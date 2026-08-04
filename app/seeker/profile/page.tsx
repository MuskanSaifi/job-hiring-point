"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { MIN_APPLY_PERCENT, profileCompleteness } from "@/lib/profile-completeness";
import {
  EMPTY_JOB_PREFERENCES,
  normalizeJobPreferences,
  type JobPreferencesInput,
} from "@/lib/job-preferences-options";
import type { ParsedResumeFields } from "@/lib/resume-parse";
import {
  DEGREE_OPTIONS,
  EXPERIENCE_OPTIONS,
  graduationYears,
  HEADLINE_OPTIONS,
  INSTITUTION_OPTIONS,
} from "@/lib/profile-form-options";
import {
  formatLocation,
  parseLocation,
  type LocationParts,
} from "@/lib/profile-location";
import { PageHeader, Panel, dashboardInput } from "@/components/dashboard/DashboardUI";
import { LocationPicker } from "@/components/seeker/LocationPicker";
import {
  ProfileChipSelect,
  ProfileMultiChipSelect,
  ProfileNumberChipSelect,
  ProfileYearChipSelect,
} from "@/components/seeker/ProfileChipSelect";
import { ProfilePreviewCard } from "@/components/seeker/ProfilePreviewCard";
import { JobPreferencesSection } from "@/components/seeker/JobPreferencesSection";
import { ResumeSection } from "@/components/seeker/ResumeSection";

type Edu = { degree: string; institution: string; year?: number };

type ProfileState = {
  phone?: string;
  location?: string;
  addressLine?: string;
  headline?: string;
  skills?: string[];
  experienceYears?: number | null;
  experienceSummary?: string;
  education?: Edu[];
  resumeUrl?: string;
  resumeFilename?: string;
  jobPreferences?: JobPreferencesInput;
};

const RECENT_YEARS = graduationYears(8);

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
  const [addressLine, setAddressLine] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState<number | null>(null);
  const [experienceSummary, setExperienceSummary] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [education, setEducation] = useState<Edu[]>(emptyEducation());
  const [jobPreferences, setJobPreferences] = useState<JobPreferencesInput>({
    ...EMPTY_JOB_PREFERENCES,
  });
  const [savedCompleteness, setSavedCompleteness] = useState({ percent: 0, missing: [] as string[] });
  const [savedCanApply, setSavedCanApply] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const livePreview = useMemo(() => {
    const educationPayload = education.filter((e) => e.degree.trim() && e.institution.trim());
    return profileCompleteness({
      headline,
      phone,
      location: formatLocation(locationParts),
      skills,
      experienceYears,
      experienceSummary,
      education: educationPayload,
      resumeUrl: profile?.resumeUrl,
    });
  }, [
    headline,
    phone,
    locationParts,
    skills,
    experienceYears,
    experienceSummary,
    education,
    profile?.resumeUrl,
  ]);

  const liveCanApply = livePreview.percent >= MIN_APPLY_PERCENT;

  function syncFormFromProfile(p: ProfileState) {
    setHeadline(p.headline ?? "");
    setPhone(p.phone ?? "");
    setLocationParts(parseLocation(p.location));
    setAddressLine(p.addressLine ?? "");
    setSkills(p.skills ?? []);
    setExperienceYears(p.experienceYears != null ? p.experienceYears : null);
    setExperienceSummary(p.experienceSummary ?? "");
    setShowSummary(!!p.experienceSummary);
    setEducation(p.education?.length ? p.education : emptyEducation());
    setJobPreferences(normalizeJobPreferences(p.jobPreferences));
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
        setSavedCompleteness(data.completeness ?? { percent: 0, missing: [] });
        setSavedCanApply(!!data.canApply?.allowed);
      } catch {
        setLoadError("Could not load profile");
      }
    })();
  }, []);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function applyParsedFields(
    fields: ParsedResumeFields,
    selected: Record<string, boolean>
  ) {
    if (selected.phone && fields.phone) setPhone(fields.phone);
    if (selected.location && fields.location) setLocationParts(parseLocation(fields.location));
    if (selected.headline && fields.headline) setHeadline(fields.headline);
    if (selected.skills && fields.skills?.length) setSkills(fields.skills);
    if (selected.experienceYears && fields.experienceYears != null) {
      setExperienceYears(fields.experienceYears);
    }
    if (selected.experienceSummary && fields.experienceSummary) {
      setExperienceSummary(fields.experienceSummary);
      setShowSummary(true);
    }
    if (selected.education && fields.education?.length) setEducation(fields.education);
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!headline.trim()) {
      toast.error("Select your role");
      scrollTo("profile");
      return;
    }

    const location = formatLocation(locationParts);
    if (!location.trim()) {
      toast.error("Select your state and city (where you live)");
      scrollTo("profile");
      return;
    }

    if (skills.length === 0) {
      toast.error("Add at least one skill");
      scrollTo("profile");
      return;
    }

    if (experienceYears === null) {
      toast.error("Select experience");
      scrollTo("profile");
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
        toast.error("Add both degree and college");
        scrollTo("profile");
        return;
      }
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length > 0 && phoneDigits.length !== 10) {
      toast.error("Enter a valid 10-digit mobile number");
      scrollTo("profile");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/seeker/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          phone: phoneDigits,
          location,
          addressLine: addressLine.trim(),
          headline: headline.trim(),
          skills,
          experienceYears,
          experienceSummary: experienceSummary.trim(),
          education: educationPayload,
          jobPreferences,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Save failed");
        return;
      }
      setProfile(data.profile);
      syncFormFromProfile(data.profile);
      setSavedCompleteness(data.completeness ?? { percent: 0, missing: [] });
      setSavedCanApply(!!data.canApply?.allowed);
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
        setSavedCompleteness(profileData.completeness ?? { percent: 0, missing: [] });
        setSavedCanApply(!!profileData.canApply?.allowed);
      }
      toast.success("Resume uploaded — tap Extract details to auto-fill");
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
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-64 rounded-lg bg-slate-200" />
        <div className="h-32 rounded-2xl bg-slate-200" />
        <div className="h-96 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job seeker profile"
        description="Skills, location & resume — different from a recruiter company page. Upload resume for auto-fill."
      />

      <div
        className={`rounded-xl border px-4 py-3 ${
          liveCanApply ? "border-emerald-200 bg-emerald-50/50" : "border-brand-100 bg-brand-50/40"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {liveCanApply ? (
              <CheckCircle2 className="size-5 text-emerald-600" />
            ) : (
              <Sparkles className="size-5 text-brand-light" />
            )}
            <p className="text-sm font-semibold text-slate-800">
              {liveCanApply ? "Ready to apply" : `${livePreview.percent}% complete`}
            </p>
          </div>
          {!liveCanApply ? (
            <p className="text-xs text-slate-500">{MIN_APPLY_PERCENT}% needed to apply</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <div className="space-y-5">
          <Panel title="Resume">
            <ResumeSection
              embedded
              resumeFilename={profile.resumeFilename}
              busy={busy}
              onUpload={uploadResume}
              onApplyFields={applyParsedFields}
            />
          </Panel>

          <form onSubmit={save} className="space-y-5">
            <Panel title="About you">
              <div id="profile" className="space-y-6">
                <ProfileChipSelect
                  label="I am a…"
                  options={HEADLINE_OPTIONS}
                  value={headline}
                  onChange={setHeadline}
                  allowCustom
                />
                <LocationPicker value={locationParts} onChange={setLocationParts} />
                <label className="block text-sm">
                  <span className="font-semibold text-slate-800">Mobile</span>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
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
                <ProfileMultiChipSelect
                  label="Skills"
                  selected={skills}
                  onChange={setSkills}
                  max={10}
                  compact
                />
                <ProfileNumberChipSelect
                  label="Experience"
                  options={EXPERIENCE_OPTIONS}
                  value={experienceYears}
                  onChange={setExperienceYears}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <ProfileChipSelect
                    label="Degree"
                    options={DEGREE_OPTIONS}
                    value={education[0]?.degree ?? ""}
                    onChange={(v) =>
                      setEducation((rows) => {
                        const cur = rows[0] ?? { degree: "", institution: "" };
                        return [{ ...cur, degree: v }];
                      })
                    }
                    allowCustom
                  />
                  <ProfileChipSelect
                    label="College"
                    options={INSTITUTION_OPTIONS}
                    value={education[0]?.institution ?? ""}
                    onChange={(v) =>
                      setEducation((rows) => {
                        const cur = rows[0] ?? { degree: "", institution: "" };
                        return [{ ...cur, institution: v }];
                      })
                    }
                    allowCustom
                  />
                </div>
                <ProfileYearChipSelect
                  label="Passing year (optional)"
                  years={RECENT_YEARS}
                  value={education[0]?.year}
                  onChange={(year) =>
                    setEducation((rows) => {
                      const cur = rows[0] ?? { degree: "", institution: "" };
                      return [{ ...cur, year }];
                    })
                  }
                />
                {!showSummary && !experienceSummary ? (
                  <button
                    type="button"
                    onClick={() => setShowSummary(true)}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    + Work summary (optional)
                  </button>
                ) : showSummary || experienceSummary ? (
                  <label className="block text-sm">
                    <span className="font-semibold text-slate-800">Work summary</span>
                    <textarea
                      rows={2}
                      maxLength={5000}
                      value={experienceSummary}
                      onChange={(e) => setExperienceSummary(e.target.value)}
                      placeholder="Brief — companies & roles"
                      className={dashboardInput}
                    />
                  </label>
                ) : null}
              </div>
            </Panel>

            <Panel title="Job preferences">
              <JobPreferencesSection value={jobPreferences} onChange={setJobPreferences} />
            </Panel>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-brand-light to-brand py-3.5 text-sm font-bold text-white shadow-md disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save profile"}
            </button>
          </form>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <ProfilePreviewCard
              headline={headline}
              phone={phone}
              location={locationParts}
              addressLine={addressLine}
              skills={skills}
              experienceYears={experienceYears}
              education={education}
              resumeFilename={profile.resumeFilename}
              jobPreferences={jobPreferences}
              percent={livePreview.percent}
              canApply={liveCanApply}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
