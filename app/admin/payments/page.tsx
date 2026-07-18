"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  adminBtnGhost,
  adminCard,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/dashboard/DashboardUI";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<
    {
      _id: string;
      planName: string;
      amountPaise: number;
      status: string;
      userId?: { name?: string; email?: string };
    }[]
  >([]);

  async function load() {
    const res = await fetch("/api/admin/payments", { credentials: "include" });
    const data = await res.json();
    setPayments(data.payments || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error || "Failed");
      return;
    }
    toast.success("Payment record updated");
    void load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Razorpay orders from recruiter subscription and featured jobs."
      />

      {payments.length === 0 ? (
        <EmptyState message="No payment records yet." />
      ) : (
        <ul className="flex flex-col gap-3">
          {payments.map((p) => (
            <li key={p._id} className={adminCard}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{p.planName}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {p.userId?.name} · ₹{(p.amountPaise / 100).toLocaleString("en-IN")}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {["created", "paid", "failed", "refunded"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void setStatus(p._id, s)}
                    className={adminBtnGhost}
                  >
                    Mark {s}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
