"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

type Props = {
  jobId: string;
  recruiterId: string;
};

export function JobChatPanel({ jobId, recruiterId }: Props) {
  const user = useAuthStore((s) => s.user);
  const [applied, setApplied] = useState(false);
  const [messages, setMessages] = useState<
    { _id: string; body: string; fromUserId: string; createdAt: string }[]
  >([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const peerId = recruiterId;

  const canUse = user?.role === "job_seeker" && applied;

  useEffect(() => {
    if (!user || user.role !== "job_seeker") return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/jobs/${jobId}/application-status`, {
        credentials: "include",
      });
      const j = await res.json();
      if (!cancelled) setApplied(!!j.applied);
    })();
    return () => {
      cancelled = true;
    };
  }, [jobId, user]);

  useEffect(() => {
    if (!canUse) return;
    const url =
      typeof window !== "undefined" ? window.location.origin : undefined;
    if (!url) return;

    const socket = io(url, {
      path: "/socket.io",
      withCredentials: true,
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit(
        "chat:join",
        { jobId, peerUserId: peerId },
        (ack: { error?: string; ok?: boolean }) => {
          if (ack?.error) toast.error(ack.error);
        }
      );
    });

    socket.on(
      "chat:message",
      (payload: { message: { _id: string; body: string; fromUserId: string; createdAt: string } }) => {
        if (payload?.message) {
          setMessages((m) => [...m, payload.message]);
        }
      }
    );

    socket.on(
      "chat:typing",
      (payload: { fromUserId?: string; typing?: boolean }) => {
        if (payload?.fromUserId === peerId) {
          setTyping(!!payload.typing);
        }
      }
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [canUse, jobId, peerId]);

  useEffect(() => {
    if (!canUse) return;
    (async () => {
      const sp = new URLSearchParams({ jobId, peerUserId: peerId, limit: "50" });
      const res = await fetch(`/api/chat?${sp}`, { credentials: "include" });
      const j = await res.json();
      if (res.ok && Array.isArray(j.messages)) {
        setMessages(j.messages);
      }
    })();
  }, [canUse, jobId, peerId]);

  async function send() {
    const trimmed = text.trim();
    if (!trimmed || !socketRef.current?.connected) return;
    socketRef.current.emit(
      "chat:message",
      { jobId, peerUserId: peerId, body: trimmed },
      (ack: { error?: string }) => {
        if (ack?.error) toast.error(ack.error);
      }
    );
    setText("");
  }

  function emitTyping(v: boolean) {
    socketRef.current?.emit("chat:typing", {
      jobId,
      peerUserId: peerId,
      typing: v,
    });
  }

  if (!user || user.role !== "job_seeker") return null;

  if (!applied) {
    return (
      <p className="mt-6 text-sm text-slate-500">
        Apply to this job to chat with the recruiter in real time.
      </p>
    );
  }

  return (
    <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        Recruiter chat
      </h2>
      {typing ? (
        <p className="mt-1 text-xs italic text-slate-500">Recruiter is typing…</p>
      ) : null}
      <div className="mt-3 max-h-64 space-y-2 overflow-y-auto rounded-lg bg-white p-2 text-sm dark:bg-slate-950">
        {messages.map((m) => (
          <div
            key={m._id}
            className={
              m.fromUserId === user.id ? "text-right text-indigo-700" : "text-slate-700"
            }
          >
            {m.body}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          className="flex-1 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900"
          value={text}
          placeholder="Message…"
          onChange={(e) => {
            setText(e.target.value);
            emitTyping(true);
          }}
          onBlur={() => emitTyping(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void send();
          }}
        />
        <button
          type="button"
          className="rounded bg-indigo-600 px-3 py-1 text-sm font-medium text-white"
          onClick={() => void send()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
