/** Shared job preference options for seeker profile (web + API validation). */

export const JOB_TYPE_OPTIONS = [
  { value: "full_time", label: "Full time" },
  { value: "part_time", label: "Part time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "remote", label: "Remote" },
] as const;

export const WORK_MODE_OPTIONS = [
  { value: "onsite", label: "Office / On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Work from home" },
] as const;

export const EMPLOYMENT_STATUS_OPTIONS = [
  { value: "employed", label: "Currently employed" },
  { value: "unemployed", label: "Not working / job seeking" },
  { value: "student", label: "Student / fresher" },
  { value: "freelancer", label: "Freelancer / consultant" },
] as const;

export const NOTICE_PERIOD_OPTIONS = [
  { value: "immediate", label: "Immediate joiner" },
  { value: "15_days", label: "15 days" },
  { value: "30_days", label: "30 days" },
  { value: "60_days", label: "60 days" },
  { value: "90_days", label: "90 days" },
  { value: "serving_notice", label: "Serving notice period" },
] as const;

export const SHIFT_OPTIONS = [
  { value: "day", label: "Day shift" },
  { value: "night", label: "Night shift" },
  { value: "flexible", label: "Flexible" },
] as const;

export const INDUSTRY_OPTIONS = [
  "IT / Software",
  "Banking & Finance",
  "Healthcare",
  "Education",
  "Retail / E-commerce",
  "Manufacturing",
  "Telecom",
  "Real Estate",
  "Media & Entertainment",
  "Logistics",
  "Hospitality",
  "Government / PSU",
  "Consulting",
  "Automobile",
  "Pharma / Biotech",
  "BPO / KPO",
  "Startup",
  "Any industry",
] as const;

export const PREFERRED_ROLE_OPTIONS = [
  "Software Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Business Analyst",
  "Digital Marketer",
  "Sales Executive",
  "HR Executive",
  "Accountant",
  "Content Writer",
  "Graphic Designer",
  "Customer Support",
  "Project Manager",
  "Operations Executive",
  "Field Sales",
  "Teacher / Trainer",
  "Nurse / Healthcare",
] as const;

/** Popular cities for preferred work location (multi-select). */
export const PREFERRED_LOCATION_OPTIONS = [
  "Bangalore",
  "Mumbai",
  "Delhi NCR",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Chandigarh",
  "Indore",
  "Kochi",
  "Remote / WFH",
  "Any city in India",
] as const;

/** Salary presets in INR LPA (lakhs per annum). */
export const SALARY_PRESETS = [
  { label: "₹2–3 LPA", min: 200000, max: 300000 },
  { label: "₹3–5 LPA", min: 300000, max: 500000 },
  { label: "₹5–8 LPA", min: 500000, max: 800000 },
  { label: "₹8–12 LPA", min: 800000, max: 1200000 },
  { label: "₹12–18 LPA", min: 1200000, max: 1800000 },
  { label: "₹18–25 LPA", min: 1800000, max: 2500000 },
  { label: "₹25–40 LPA", min: 2500000, max: 4000000 },
  { label: "₹40+ LPA", min: 4000000, max: null as number | null },
] as const;

export type JobPreferencesInput = {
  preferredJobTypes?: string[];
  preferredWorkModes?: string[];
  preferredLocations?: string[];
  preferredIndustries?: string[];
  preferredRoles?: string[];
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  openToRelocate?: boolean;
  noticePeriod?: string;
  employmentStatus?: string;
  shiftPreferences?: string[];
};

export const EMPTY_JOB_PREFERENCES: JobPreferencesInput = {
  preferredJobTypes: [],
  preferredWorkModes: [],
  preferredLocations: [],
  preferredIndustries: [],
  preferredRoles: [],
  expectedSalaryMin: null,
  expectedSalaryMax: null,
  openToRelocate: false,
  noticePeriod: "",
  employmentStatus: "",
  shiftPreferences: [],
};

export function normalizeJobPreferences(
  raw?: JobPreferencesInput | null
): JobPreferencesInput {
  if (!raw) return { ...EMPTY_JOB_PREFERENCES };
  return {
    preferredJobTypes: raw.preferredJobTypes ?? [],
    preferredWorkModes: raw.preferredWorkModes ?? [],
    preferredLocations: raw.preferredLocations ?? [],
    preferredIndustries: raw.preferredIndustries ?? [],
    preferredRoles: raw.preferredRoles ?? [],
    expectedSalaryMin: raw.expectedSalaryMin ?? null,
    expectedSalaryMax: raw.expectedSalaryMax ?? null,
    openToRelocate: !!raw.openToRelocate,
    noticePeriod: raw.noticePeriod ?? "",
    employmentStatus: raw.employmentStatus ?? "",
    shiftPreferences: raw.shiftPreferences ?? [],
  };
}

/** How complete the job preferences section is (separate from apply gate). */
export function jobPreferencesCompleteness(prefs: JobPreferencesInput) {
  const checks: { label: string; done: boolean }[] = [
    { label: "Preferred job types", done: (prefs.preferredJobTypes?.length ?? 0) > 0 },
    { label: "Work mode", done: (prefs.preferredWorkModes?.length ?? 0) > 0 },
    { label: "Preferred cities", done: (prefs.preferredLocations?.length ?? 0) > 0 },
    { label: "Industries", done: (prefs.preferredIndustries?.length ?? 0) > 0 },
    { label: "Target roles", done: (prefs.preferredRoles?.length ?? 0) > 0 },
    {
      label: "Expected salary",
      done: prefs.expectedSalaryMin != null || prefs.expectedSalaryMax != null,
    },
    { label: "Notice period", done: !!prefs.noticePeriod?.trim() },
    { label: "Employment status", done: !!prefs.employmentStatus?.trim() },
  ];
  const done = checks.filter((c) => c.done).length;
  const percent = Math.round((done / checks.length) * 100);
  const missing = checks.filter((c) => !c.done).map((c) => c.label);
  return { percent, missing, done, total: checks.length };
}

export function formatSalaryRange(min?: number | null, max?: number | null) {
  const fmt = (n: number) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)} LPA` : `₹${n.toLocaleString("en-IN")}`;
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  if (min != null) return `${fmt(min)}+`;
  if (max != null) return `Up to ${fmt(max)}`;
  return "";
}
