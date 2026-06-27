import { normalizeRole } from "@/lib/roles";
import type { SubscriptionPlan, UserRole } from "@/types";

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
};

type LeanUser = {
  _id: { toString(): string };
  email: string;
  name: string;
  role: UserRole | "employer";
  subscriptionPlan?: SubscriptionPlan;
  subscriptionExpiresAt?: Date | null;
};

export function toPublicUser(user: LeanUser): PublicUser {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: normalizeRole(user.role) ?? "job_seeker",
    subscriptionPlan: user.subscriptionPlan ?? "free",
    subscriptionExpiresAt: user.subscriptionExpiresAt
      ? new Date(user.subscriptionExpiresAt).toISOString()
      : null,
  };
}
