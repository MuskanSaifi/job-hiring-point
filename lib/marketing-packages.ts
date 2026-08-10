/**
 * Published marketing package rates (INR).
 * Separate from live Razorpay Free/Pro/Premium billing in lib/plans.ts.
 */

export function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export const RECRUITER_PACKAGE_PRICES = {
  basic: { amount: 499, period: "for 30 days", periodShort: "30 days" },
  standard: { amount: 999, period: "for 30 days", periodShort: "30 days" },
  premium: { amount: 2_999, period: "per month", periodShort: "month" },
  elite: { amount: 9_999, period: "per month", periodShort: "month" },
} as const;

export const SEEKER_PACKAGE_PRICES = {
  basic: { amount: 0, period: "forever", periodShort: "forever" },
  standard: { amount: 199, period: "per month", periodShort: "month" },
  premium: { amount: 499, period: "per month", periodShort: "month" },
} as const;

export const PACKAGE_PRICING_NOTES = {
  currency: "All prices in Indian Rupees (INR).",
  taxes: "Taxes (GST) extra where applicable, as shown at checkout / invoice.",
  payment: "Secure payments via Razorpay. We never store your card details.",
  change: "Upgrade, renew, or modify anytime — contact support for changes.",
  published: "Rates below are our published package prices. Custom enterprise quotes available on request.",
} as const;
