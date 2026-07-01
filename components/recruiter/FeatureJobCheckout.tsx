"use client";

import Script from "next/script";
import { useState } from "react";
import toast from "react-hot-toast";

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

export function FeatureJobCheckout({ jobId }: { jobId: string }) {
  const [loading, setLoading] = useState(false);

  async function payFeatured() {
    setLoading(true);
    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          purchaseKind: "featured_job",
          jobId,
          featuredDays: 14,
        }),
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
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: Number(data.amount),
        currency: data.currency,
        name: "Job Hiring Point",
        description: "Feature this job (14 days)",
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
          toast.success("Job is now featured");
        },
      });
      rzp.open();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10 max-w-2xl rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-100">
        Boost visibility
      </h2>
      <p className="mt-1 text-xs text-amber-900/80 dark:text-amber-100/80">
        Pay to pin this job on top of search and the homepage for 14 days (after admin
        publish). Requires Razorpay keys in{" "}
        <code className="rounded bg-white/60 px-1 dark:bg-black/30">.env.local</code>.
      </p>
      <button
        type="button"
        disabled={loading}
        onClick={() => void payFeatured()}
        className="mt-3 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? "…" : "Pay to feature (14 days)"}
      </button>
    </div>
  );
}
