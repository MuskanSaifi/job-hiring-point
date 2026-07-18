import { normalizePhone } from "@/lib/phone";

export function sanitizeEducationInput(
  education: { degree: string; institution: string; year?: number }[] | undefined
) {
  if (!education?.length) return [];
  return education
    .map((e) => ({
      degree: e.degree.trim(),
      institution: e.institution.trim(),
      ...(e.year != null ? { year: e.year } : {}),
    }))
    .filter((e) => e.degree && e.institution)
    .slice(0, 10);
}

export function parseSkillsInput(skills: string | string[] | undefined) {
  if (skills === undefined) return undefined;
  const list = Array.isArray(skills)
    ? skills
    : skills.split(",").map((s) => s.trim());
  return [...new Set(list.map((s) => s.trim()).filter(Boolean))].slice(0, 20);
}

export function buildProfileUpdate(
  data: {
    phone?: string;
    location?: string;
    headline?: string;
    skills?: string | string[];
    experienceYears?: number | null;
    experienceSummary?: string;
    education?: { degree: string; institution: string; year?: number }[];
  },
  authPhone?: string | null
) {
  const update: Record<string, unknown> = {};

  if (data.phone !== undefined) {
    const trimmed = data.phone.trim();
    if (trimmed) {
      const normalized = normalizePhone(trimmed);
      if (normalized) update.phone = normalized;
    } else if (authPhone) {
      update.phone = authPhone;
    } else {
      update.phone = "";
    }
  }
  if (data.location !== undefined) update.location = data.location.trim();
  if (data.headline !== undefined) update.headline = data.headline.trim();
  if (data.skills !== undefined) update.skills = parseSkillsInput(data.skills);
  if (data.experienceYears !== undefined) {
    update.experienceYears = data.experienceYears;
  }
  if (data.experienceSummary !== undefined) {
    update.experienceSummary = data.experienceSummary.trim();
  }
  if (data.education !== undefined) {
    update.education = sanitizeEducationInput(data.education);
  }

  return update;
}
