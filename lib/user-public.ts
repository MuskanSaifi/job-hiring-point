import { normalizeRole } from "@/lib/roles";
import type { SubscriptionPlan, UserRole } from "@/types";

export type PublicUser = {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: UserRole;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
};

type LeanUser = {
  _id: { toString(): string };
  email: string;
  phone?: string | null;
  name: string;
  role: UserRole | "employer";
  subscriptionPlan?: SubscriptionPlan;
  subscriptionExpiresAt?: Date | null;
};

export function toPublicUser(user: LeanUser): PublicUser {
  const placeholder = user.phone ? `${user.phone}@phone.jobhiringpoint.com` : null;
  const email =
    placeholder && user.email === placeholder ? "" : user.email;
  return {
    id: user._id.toString(),
    email,
    phone: user.phone ?? null,
    name: user.name,
    role: normalizeRole(user.role) ?? "job_seeker",
    subscriptionPlan: user.subscriptionPlan ?? "free",
    subscriptionExpiresAt: user.subscriptionExpiresAt
      ? new Date(user.subscriptionExpiresAt).toISOString()
      : null,
  };
}
