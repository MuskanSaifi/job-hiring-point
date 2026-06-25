import type { SubscriptionPlan } from "@/types";

/** Max concurrent “active” jobs (draft + pending_review + published) per plan. */
export const SUBSCRIPTION_JOB_LIMITS: Record<SubscriptionPlan, number> = {
  free: 2,
  pro: 20,
  premium: Number.POSITIVE_INFINITY,
};

export type PaidPlanKey = "pro" | "premium";

export type SubscriptionPlanDef = {
  key: PaidPlanKey;
  label: string;
  jobLimit: number;
  /** Razorpay amount in paise (override with env). */
  amountPaise: number;
  durationDays: number;
};

function intEnv(name: string, fallback: number) {
  const v = process.env[name];
  if (!v) return fallback;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function getSubscriptionPlans(): Record<
  PaidPlanKey,
  SubscriptionPlanDef
> {
  return {
    pro: {
      key: "pro",
      label: "Pro",
      jobLimit: SUBSCRIPTION_JOB_LIMITS.pro,
      amountPaise: intEnv("SUBSCRIPTION_PRO_AMOUNT_PAISE", 999_00),
      durationDays: intEnv("SUBSCRIPTION_PRO_DURATION_DAYS", 30),
    },
    premium: {
      key: "premium",
      label: "Premium",
      jobLimit: SUBSCRIPTION_JOB_LIMITS.premium,
      amountPaise: intEnv("SUBSCRIPTION_PREMIUM_AMOUNT_PAISE", 2999_00),
      durationDays: intEnv("SUBSCRIPTION_PREMIUM_DURATION_DAYS", 30),
    },
  };
}

/** Price per calendar day for featuring a job (paise). */
export function getFeaturedDailyPaise(): number {
  return intEnv("FEATURED_JOB_DAILY_PAISE", 50_000);
}
