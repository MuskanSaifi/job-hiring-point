export type UserRole = "job_seeker" | "employer" | "admin";

export type SubscriptionPlan = "free" | "pro" | "premium";

export type PaymentPurchaseKind = "subscription" | "featured_job" | "legacy";

export type NotificationType =
  | "application_received"
  | "application_status"
  | "payment"
  | "system";

export type JobModerationStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "closed";

export type ApplicationStatus =
  | "applied"
  | "shortlisted"
  | "rejected"
  | "interview_scheduled";

export type PaymentStatus = "created" | "paid" | "failed" | "refunded";

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}
