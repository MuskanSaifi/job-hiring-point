"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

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
    <div>
      <h1 className="text-2xl font-bold">Payments</h1>
      <p className="mt-1 text-sm text-slate-500">
        Razorpay orders created from the recruiter subscription page.
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {payments.map((p) => (
          <li
            key={p._id}
            className="rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="font-medium">{p.planName}</p>
            <p className="text-slate-500">
              {p.userId?.name} · ₹{(p.amountPaise / 100).toLocaleString()} ·{" "}
              <span className="font-semibold">{p.status}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["created", "paid", "failed", "refunded"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void setStatus(p._id, s)}
                  className="rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700"
                >
                  Mark {s}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {payments.length === 0 && (
        <p className="mt-8 text-slate-500">No payment records yet.</p>
      )}
    </div>
  );
}
