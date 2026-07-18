"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { fetchUnreadNotificationCount } from "@/lib/notifications-unread";

const POLL_MS = 60_000;

export function NotificationsBell() {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<
    { _id: string; message: string; isRead: boolean; createdAt: string }[]
  >([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    async function refresh(force = false) {
      const count = await fetchUnreadNotificationCount(force);
      if (!cancelled && count !== null) setUnread(count);
    }

    void refresh(true);

    const interval = setInterval(() => void refresh(), POLL_MS);

    function onVisible() {
      if (document.visibilityState === "visible") void refresh();
    }
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId]);

  async function loadList() {
    const res = await fetch("/api/notifications?limit=10", {
      credentials: "include",
    });
    const j = await res.json();
    if (Array.isArray(j.notifications)) setItems(j.notifications);
  }

  async function markRead(id: string) {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ids: [id] }),
    });
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnread((u) => Math.max(0, u - 1));
  }

  if (!userId) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label="Notifications"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) void loadList();
        }}
      >
        <span className="text-lg">🔔</span>
        {unread > 0 ? (
          <span className="absolute right-0 top-0 min-w-[18px] rounded-full bg-red-500 px-1 text-center text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white py-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 pb-2 dark:border-slate-800">
            <span className="text-sm font-semibold">Notifications</span>
            <button
              type="button"
              className="text-xs text-indigo-600 hover:underline"
              onClick={async () => {
                await fetch("/api/notifications/read", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  credentials: "include",
                  body: JSON.stringify({ markAll: true }),
                });
                setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
                setUnread(0);
              }}
            >
              Mark all read
            </button>
          </div>
          <ul className="max-h-72 overflow-y-auto text-sm">
            {items.length === 0 ? (
              <li className="px-3 py-4 text-slate-500">No notifications yet.</li>
            ) : (
              items.map((n) => (
                <li
                  key={n._id}
                  className={`border-b border-slate-50 px-3 py-2 dark:border-slate-800 ${
                    n.isRead ? "opacity-70" : "bg-indigo-50/50 dark:bg-indigo-950/30"
                  }`}
                >
                  <p>{n.message}</p>
                  {!n.isRead ? (
                    <button
                      type="button"
                      className="mt-1 text-xs text-indigo-600 hover:underline"
                      onClick={() => void markRead(n._id)}
                    >
                      Mark read
                    </button>
                  ) : null}
                </li>
              ))
            )}
          </ul>
          <Link
            href="/notifications"
            className="block px-3 py-2 text-center text-xs text-indigo-600 hover:underline"
            onClick={() => setOpen(false)}
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
