"use client";

import Script from "next/script";
import { useAuthStore } from "@/store/authStore";
import { useState } from "react";
import toast from "react-hot-toast";
import { getSubscriptionPlans } from "@/lib/plans";

declare global {
  interface Window {
    Razorpay?: new (opts: {
      key: string;
      amount: number;
      currency: string;
      name: string;
      description: string;
      order_id: string;
      handler: (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) => void;
    }) => { open: () => void };
  }
}

export default function SubscriptionPage() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState<string | null>(null);
  const plans = getSubscriptionPlans();

  async function checkout(planKey: "pro" | "premium") {
    setLoading(planKey);
    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ purchaseKind: "subscription", planKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not start payment");
        return;
      }
      if (!window.Razorpay) {
        toast.error("Razorpay script not loaded");
        return;
      }
      const def = plans[planKey];
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: Number(data.amount),
        currency: data.currency,
        name: "Job Hiring Point",
        description: `${def.label} — ${def.durationDays} days`,
        order_id: data.orderId,
        handler: async (response) => {
          const v = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              ...response,
              paymentId: data.paymentId,
            }),
          });
          const vr = await v.json();
          if (!v.ok) {
            toast.error(vr.error || "Verification failed");
            return;
          }
          toast.success("Subscription activated — refresh if limits do not update.");
        },
      });
      rzp.open();
    } finally {
      setLoading(null);
    }
  }

  if (user && user.role !== "recruiter") {
    return (
      <p className="text-sm text-slate-600">
        Subscriptions are for recruiter accounts.{" "}
        <a href="/login/recruiter" className="text-indigo-600 hover:underline">
          Sign in as recruiter
        </a>
        .
      </p>
    );
  }

  return (
    <div>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <h1 className="text-2xl font-bold">Plans & billing</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
        <strong>Free</strong> includes 2 active job postings. Upgrade for more listings and
        homepage visibility via featured jobs (from the job editor). Configure Razorpay in{" "}
        <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">.env.local</code>.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold">Free</h2>
          <p className="mt-2 text-3xl font-bold">₹0</p>
          <ul className="mt-4 list-inside list-disc text-sm text-slate-600">
            <li>2 active jobs</li>
            <li>Standard listing</li>
          </ul>
        </div>
        <div className="rounded-2xl border-2 border-indigo-500 bg-white p-5 dark:bg-slate-900">
          <h2 className="text-lg font-semibold">Pro</h2>
          <p className="mt-2 text-3xl font-bold">
            ₹{(plans.pro.amountPaise / 100).toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-slate-500">{plans.pro.durationDays} days</p>
          <ul className="mt-4 list-inside list-disc text-sm text-slate-600">
            <li>20 active jobs</li>
            <li>Email support</li>
          </ul>
          <button
            type="button"
            disabled={!!loading}
            onClick={() => void checkout("pro")}
            className="mt-6 w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading === "pro" ? "…" : "Upgrade to Pro"}
          </button>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold">Premium</h2>
          <p className="mt-2 text-3xl font-bold">
            ₹{(plans.premium.amountPaise / 100).toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-slate-500">{plans.premium.durationDays} days</p>
          <ul className="mt-4 list-inside list-disc text-sm text-slate-600">
            <li>Unlimited active jobs</li>
            <li>Priority moderation (coming soon)</li>
          </ul>
          <button
            type="button"
            disabled={!!loading}
            onClick={() => void checkout("premium")}
            className="mt-6 w-full rounded-lg border border-slate-300 py-2 text-sm font-semibold dark:border-slate-600"
          >
            {loading === "premium" ? "…" : "Upgrade to Premium"}
          </button>
        </div>
      </div>
    </div>
  );
}
