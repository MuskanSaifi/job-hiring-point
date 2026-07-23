import {
  EMPTY_JOB_PREFERENCES,
  type JobPreferencesInput,
  normalizeJobPreferences,
} from "@/lib/job-preferences-options";

function uniqTrimmed(list: string[] | undefined, max: number) {
  if (!list?.length) return [];
  return [...new Set(list.map((s) => s.trim()).filter(Boolean))].slice(0, max);
}

export function sanitizeJobPreferencesInput(
  prefs: JobPreferencesInput | undefined
): JobPreferencesInput {
  if (!prefs) return { ...EMPTY_JOB_PREFERENCES };

  const normalized = normalizeJobPreferences(prefs);
  return {
    preferredJobTypes: uniqTrimmed(normalized.preferredJobTypes, 5),
    preferredWorkModes: uniqTrimmed(normalized.preferredWorkModes, 3),
    preferredLocations: uniqTrimmed(normalized.preferredLocations, 12),
    preferredIndustries: uniqTrimmed(normalized.preferredIndustries, 10),
    preferredRoles: uniqTrimmed(normalized.preferredRoles, 8),
    expectedSalaryMin: normalized.expectedSalaryMin ?? null,
    expectedSalaryMax: normalized.expectedSalaryMax ?? null,
    openToRelocate: !!normalized.openToRelocate,
    noticePeriod: normalized.noticePeriod?.trim() ?? "",
    employmentStatus: normalized.employmentStatus?.trim() ?? "",
    shiftPreferences: uniqTrimmed(normalized.shiftPreferences, 3),
  };
}
