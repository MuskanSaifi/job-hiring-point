import { Company } from "@/models/Company";
import { Job } from "@/models/Job";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { User } from "@/models/User";
import type { UserRole } from "@/types";

export type RoleSwitchEligibility = {
  currentRole: UserRole;
  targetRole: "job_seeker" | "recruiter";
  canSwitch: boolean;
  blockers: string[];
};

export async function getRoleSwitchEligibility(
  userId: string,
  currentRole: UserRole
): Promise<RoleSwitchEligibility | null> {
  if (currentRole !== "job_seeker" && currentRole !== "recruiter") {
    return null;
  }

  const targetRole: "job_seeker" | "recruiter" =
    currentRole === "job_seeker" ? "recruiter" : "job_seeker";

  const blockers: string[] = [];

  if (currentRole === "recruiter") {
    const activeJobs = await Job.countDocuments({
      recruiterId: userId,
      status: { $in: ["published", "pending_review"] },
    });
    if (activeJobs > 0) {
      blockers.push(
        `You have ${activeJobs} active job post(s). Close or unpublish them before switching to Job Seeker.`
      );
    }
  }

  return {
    currentRole,
    targetRole,
    canSwitch: blockers.length === 0,
    blockers,
  };
}

export async function switchUserRole(
  userId: string,
  newRole: "job_seeker" | "recruiter"
) {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw new RoleSwitchError("Account not found", 404);
  }

  const currentRole = user.role as UserRole;
  if (currentRole === "admin") {
    throw new RoleSwitchError("Admin accounts cannot change role", 403);
  }
  if (currentRole === newRole) {
    throw new RoleSwitchError("You are already registered with this account type", 400);
  }

  const eligibility = await getRoleSwitchEligibility(userId, currentRole);
  if (!eligibility) {
    throw new RoleSwitchError("Role switch is not available", 403);
  }
  if (newRole !== eligibility.targetRole) {
    throw new RoleSwitchError("Invalid target role", 400);
  }
  if (!eligibility.canSwitch) {
    throw new RoleSwitchError(eligibility.blockers.join(" "), 409, eligibility.blockers);
  }

  if (newRole === "job_seeker") {
    const existing = await JobSeekerProfile.exists({ userId });
    if (!existing) {
      await JobSeekerProfile.create({
        userId,
        phone: user.phone ?? undefined,
        skills: [],
        education: [],
      });
    }
  }

  if (newRole === "recruiter") {
    const existingCompany = await Company.exists({ ownerId: userId });
    if (!existingCompany) {
      await Company.create({
        ownerId: userId,
        name: `${user.name}'s Company`,
      });
    }
  }

  user.role = newRole;
  await user.save();

  return { user, eligibility };
}

export class RoleSwitchError extends Error {
  blockers?: string[];
  status: number;

  constructor(message: string, status: number, blockers?: string[]) {
    super(message);
    this.status = status;
    this.blockers = blockers;
  }
}
