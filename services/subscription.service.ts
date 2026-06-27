import type { SubscriptionPlan } from "@/types";
import { Job } from "@/models/Job";
import { User } from "@/models/User";
import { SUBSCRIPTION_JOB_LIMITS } from "@/lib/plans";

const ACTIVE_JOB_STATUSES = ["draft", "pending_review", "published"] as const;

export function effectiveSubscriptionPlan(user: {
  subscriptionPlan?: SubscriptionPlan | null;
  subscriptionExpiresAt?: Date | string | null;
}): SubscriptionPlan {
  const plan = (user.subscriptionPlan ?? "free") as SubscriptionPlan;
  if (plan === "free") return "free";
  const exp = user.subscriptionExpiresAt;
  if (!exp) return "free";
  if (new Date(exp).getTime() <= Date.now()) return "free";
  return plan;
}

export function jobPostingLimitForPlan(plan: SubscriptionPlan): number {
  return SUBSCRIPTION_JOB_LIMITS[plan];
}

export async function countActiveRecruiterJobs(recruiterId: string) {
  return Job.countDocuments({
    recruiterId,
    status: { $in: [...ACTIVE_JOB_STATUSES] },
  });
}

export async function assertRecruiterCanCreateJob(recruiterId: string) {
  const user = await User.findById(recruiterId).lean();
  if (!user) {
    return { ok: false as const, error: "User not found" };
  }
  const plan = effectiveSubscriptionPlan({
    subscriptionPlan: user.subscriptionPlan as SubscriptionPlan | undefined,
    subscriptionExpiresAt: user.subscriptionExpiresAt,
  });
  const limit = jobPostingLimitForPlan(plan);
  if (!Number.isFinite(limit)) {
    return { ok: true as const, plan, count: 0, limit };
  }
  const count = await countActiveRecruiterJobs(recruiterId);
  if (count >= limit) {
    return {
      ok: false as const,
      error: `Job limit reached for the ${plan} plan (${limit} active jobs). Upgrade to post more.`,
      plan,
      count,
      limit,
    };
  }
  return { ok: true as const, plan, count, limit };
}
