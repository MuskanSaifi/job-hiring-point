export type ProfileFields = {
  phone?: string;
  location?: string;
  headline?: string;
  skills?: string[];
  experienceYears?: number | null;
  experienceSummary?: string;
  education?: { degree?: string; institution?: string }[];
  resumeUrl?: string;
};

const WEIGHTS = {
  headline: 15,
  phone: 10,
  location: 10,
  skills: 20,
  experienceYears: 10,
  experienceSummary: 15,
  education: 10,
  resume: 10,
} as const;

function hasValidEducation(education?: { degree?: string; institution?: string }[]) {
  return (
    education?.some(
      (e) => !!e.degree?.trim() && !!e.institution?.trim()
    ) ?? false
  );
}

export function profileCompleteness(profile: ProfileFields | null | undefined) {
  if (!profile) return { percent: 0, missing: ["Complete your profile"] };

  let score = 0;
  const missing: string[] = [];

  if (profile.headline?.trim()) score += WEIGHTS.headline;
  else missing.push("Add a headline");

  if (profile.phone?.trim()) score += WEIGHTS.phone;
  else missing.push("Add phone number");

  if (profile.location?.trim()) score += WEIGHTS.location;
  else missing.push("Add your address (city)");

  if (profile.skills?.length) score += WEIGHTS.skills;
  else missing.push("Add skills");

  if (profile.experienceYears != null && profile.experienceYears >= 0) {
    score += WEIGHTS.experienceYears;
  } else missing.push("Add experience years");

  if (profile.experienceSummary?.trim()) score += WEIGHTS.experienceSummary;
  else missing.push("Add experience summary");

  if (hasValidEducation(profile.education)) score += WEIGHTS.education;
  else missing.push("Add education");

  if (profile.resumeUrl?.trim()) score += WEIGHTS.resume;
  else missing.push("Upload resume");

  return { percent: score, missing };
}

/** Minimum profile % required before applying to jobs. */
export const MIN_APPLY_PERCENT = 60;

export function canApplyToJobs(profile: ProfileFields | null | undefined) {
  const { percent, missing } = profileCompleteness(profile);
  return {
    allowed: percent >= MIN_APPLY_PERCENT,
    percent,
    missing,
  };
}
