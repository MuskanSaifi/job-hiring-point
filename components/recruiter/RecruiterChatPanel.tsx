"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

type Props = {
  jobId: string;
  peerUserId: string;
  peerLabel?: string;
};

export function RecruiterChatPanel({ jobId, peerUserId, peerLabel = "Candidate" }: Props) {
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<
    { _id: string; body: string; fromUserId: string; createdAt: string }[]
  >([]);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const canUse = user?.role === "recruiter";

  useEffect(() => {
    if (!canUse || !open) return;
    const url = typeof window !== "undefined" ? window.location.origin : undefined;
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
        { jobId, peerUserId },
        (ack: { error?: string }) => {
          if (ack?.error) toast.error(ack.error);
        }
      );
    });

    socket.on(
      "chat:message",
      (payload: {
        message: { _id: string; body: string; fromUserId: string; createdAt: string };
      }) => {
        if (payload?.message) setMessages((m) => [...m, payload.message]);
      }
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [canUse, open, jobId, peerUserId]);

  useEffect(() => {
    if (!canUse || !open) return;
    (async () => {
      const sp = new URLSearchParams({ jobId, peerUserId, limit: "50" });
      const res = await fetch(`/api/chat?${sp}`, { credentials: "include" });
      const j = await res.json();
      if (res.ok && Array.isArray(j.messages)) setMessages(j.messages);
    })();
  }, [canUse, open, jobId, peerUserId]);

  async function send() {
    const trimmed = text.trim();
    if (!trimmed || !socketRef.current?.connected) return;
    socketRef.current.emit(
      "chat:message",
      { jobId, peerUserId, body: trimmed },
      (ack: { error?: string }) => {
        if (ack?.error) toast.error(ack.error);
      }
    );
    setText("");
  }

  if (!canUse) return null;

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-sm font-semibold text-brand-light hover:underline"
      >
        {open ? "Hide chat" : `Message ${peerLabel}`}
      </button>
      {open ? (
        <>
          <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-lg bg-white p-2 text-sm">
            {messages.map((m) => (
              <div
                key={m._id}
                className={
                  m.fromUserId === user?.id ? "text-right text-brand" : "text-slate-700"
                }
              >
                {m.body}
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              className="flex-1 rounded border border-slate-200 px-2 py-1 text-sm"
              value={text}
              placeholder="Type a message…"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void send();
              }}
            />
            <button
              type="button"
              onClick={() => void send()}
              className="rounded bg-brand-light px-3 py-1 text-sm font-medium text-white"
            >
              Send
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
