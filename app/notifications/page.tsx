"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { notificationHref } from "@/lib/notification-links";

type Notification = {
  _id: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  meta?: Record<string, unknown>;
};

export default function NotificationsPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const res = await fetch("/api/notifications?limit=50", { credentials: "include" });
      const data = await res.json();
      setItems(data.notifications || []);
    })();
  }, [user]);

  async function markAllRead() {
    await fetch("/api/notifications/read", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  if (loading || !user) {
    return <p className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-500">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {items.some((n) => !n.isRead) ? (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="text-sm font-semibold text-brand-light hover:underline"
          >
            Mark all as read
          </button>
        ) : null}
      </div>
      <ul className="mt-6 flex flex-col gap-2">
        {items.map((n) => {
          const href = user ? notificationHref(n.type, n.meta, user.role) : null;
          const inner = (
            <>
              {n.message}
              <p className="mt-1 text-xs text-slate-400">
                {new Date(n.createdAt).toLocaleString()}
              </p>
              {href ? (
                <p className="mt-1 text-xs font-semibold text-brand-light">View →</p>
              ) : null}
            </>
          );
          return (
            <li
              key={n._id}
              className={`rounded-xl border px-4 py-3 text-sm ${
                n.isRead
                  ? "border-slate-200 bg-white text-slate-600"
                  : "border-brand-200 bg-brand-50 font-medium text-slate-800"
              }`}
            >
              {href ? (
                <Link href={href} className="block hover:opacity-90">
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </li>
          );
        })}
      </ul>
      {items.length === 0 ? (
        <p className="mt-12 text-center text-slate-500">No notifications yet.</p>
      ) : null}
      <p className="mt-8 text-center text-sm text-slate-500">
        <Link href={user.role === "recruiter" ? "/recruiter/dashboard" : "/seeker/dashboard"} className="text-brand-light hover:underline">
          ← Back to dashboard
        </Link>
      </p>
    </div>
  );
}
