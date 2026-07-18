"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/dashboard/DashboardUI";

export type ChatThreadSummary = {
  jobId: string;
  jobTitle: string;
  peerUserId: string;
  peerName: string;
  lastMessage: {
    _id: string;
    body: string;
    fromUserId: string;
    createdAt: string;
  } | null;
  unreadCount: number;
  updatedAt: string;
};

type Props = {
  basePath: "/seeker/messages" | "/recruiter/messages";
};

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (sameDay) {
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function ChatInbox({ basePath }: Props) {
  const [threads, setThreads] = useState<ChatThreadSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/chat/threads", { credentials: "include" });
        const j = await res.json();
        if (!cancelled && res.ok && Array.isArray(j.threads)) {
          setThreads(j.threads);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading conversations…</p>;
  }

  if (threads.length === 0) {
    return (
      <EmptyState message="No conversations yet. Apply to jobs to start chatting with recruiters." />
    );
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
      {threads.map((t) => {
        const href = `${basePath}/${t.jobId}/${t.peerUserId}`;
        const preview = t.lastMessage?.body ?? "Start a conversation";
        return (
          <li key={`${t.jobId}-${t.peerUserId}`}>
            <Link
              href={href}
              className="flex items-start gap-3 px-4 py-4 transition hover:bg-brand-50/60 dark:hover:bg-slate-800/60"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-light">
                <MessageCircle className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                    {t.peerName}
                  </p>
                  <span className="shrink-0 text-xs text-slate-400">
                    {formatTime(t.updatedAt)}
                  </span>
                </div>
                <p className="truncate text-xs font-medium text-brand-light">
                  {t.jobTitle}
                </p>
                <p className="mt-0.5 truncate text-sm text-slate-500">{preview}</p>
              </div>
              {t.unreadCount > 0 ? (
                <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {t.unreadCount > 9 ? "9+" : t.unreadCount}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
