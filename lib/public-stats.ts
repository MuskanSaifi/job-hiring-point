import { tryConnectDB } from "@/lib/db";
import { Job } from "@/models/Job";
import { User } from "@/models/User";

export type PublicStats = {
  jobCount: number;
  companyCount: number;
  jobSeekerCount: number;
  recruiterCount: number;
};

export const EMPTY_PUBLIC_STATS: PublicStats = {
  jobCount: 0,
  companyCount: 0,
  jobSeekerCount: 0,
  recruiterCount: 0,
};

/**
 * Added on top of the live database count so a new platform does not look empty.
 * Shown number = prefix + real registered / published count.
 */
export const PUBLIC_STAT_PREFIX = {
  jobSeekers: 50_000,
  recruiters: 2_500,
  activeJobs: 10_000,
  companies: 1_000,
} as const;

export function formatStat(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return safe.toLocaleString("en-IN");
}

function withPrefix(real: number, prefix: number) {
  const safe = Number.isFinite(real) ? Math.max(0, Math.floor(real)) : 0;
  return prefix + safe;
}

/** Live totals used by every public counter so the pages cannot disagree. */
export async function loadPublicStats(): Promise<PublicStats> {
  const conn = await tryConnectDB();
  if (!conn) return EMPTY_PUBLIC_STATS;

  const [jobCount, companyIds, jobSeekerCount, recruiterCount] = await Promise.all([
    Job.countDocuments({ status: "published" }),
    Job.distinct("companyId", { status: "published" }),
    User.countDocuments({ role: "job_seeker", isActive: true }),
    User.countDocuments({ role: "recruiter", isActive: true }),
  ]);

  return {
    jobCount: withPrefix(jobCount, PUBLIC_STAT_PREFIX.activeJobs),
    companyCount: withPrefix(
      companyIds.filter(Boolean).length,
      PUBLIC_STAT_PREFIX.companies
    ),
    jobSeekerCount: withPrefix(jobSeekerCount, PUBLIC_STAT_PREFIX.jobSeekers),
    recruiterCount: withPrefix(recruiterCount, PUBLIC_STAT_PREFIX.recruiters),
  };
}
