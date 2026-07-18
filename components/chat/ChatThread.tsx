"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

type Message = {
  _id: string;
  body: string;
  fromUserId: string;
  createdAt: string;
};

type Props = {
  jobId: string;
  peerUserId: string;
  peerLabel?: string;
  className?: string;
};

export function ChatThread({ jobId, peerUserId, peerLabel, className = "" }: Props) {
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      const sp = new URLSearchParams({ jobId, peerUserId, limit: "100" });
      const res = await fetch(`/api/chat?${sp}`, { credentials: "include" });
      const j = await res.json();
      if (!cancelled && res.ok && Array.isArray(j.messages)) {
        setMessages(j.messages);
      }
      if (!cancelled) setLoading(false);
    })();

    void fetch("/api/chat/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ jobId, peerUserId }),
    });

    return () => {
      cancelled = true;
    };
  }, [jobId, peerUserId, user]);

  useEffect(() => {
    if (!user) return;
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

    socket.on("chat:message", (payload: { message: Message }) => {
      if (payload?.message) {
        setMessages((m) => {
          if (m.some((x) => x._id === payload.message._id)) return m;
          return [...m, payload.message];
        });
        if (payload.message.fromUserId === peerUserId) {
          void fetch("/api/chat/read", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ jobId, peerUserId }),
          });
        }
      }
    });

    socket.on("chat:typing", (payload: { fromUserId?: string; typing?: boolean }) => {
      if (payload?.fromUserId === peerUserId) {
        setTyping(!!payload.typing);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [jobId, peerUserId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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
    emitTyping(false);
  }

  function emitTyping(v: boolean) {
    socketRef.current?.emit("chat:typing", { jobId, peerUserId, typing: v });
  }

  if (!user) return null;

  return (
    <div className={`flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 ${className}`}>
      {peerLabel ? (
        <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {peerLabel}
          </p>
        </div>
      ) : null}

      {typing ? (
        <p className="px-4 pt-2 text-xs italic text-slate-500">Typing…</p>
      ) : null}

      <div className="flex-1 space-y-2 overflow-y-auto p-4" style={{ minHeight: 280, maxHeight: 420 }}>
        {loading ? (
          <p className="text-sm text-slate-500">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.fromUserId === user.id;
            return (
              <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                    mine
                      ? "bg-brand-light text-white"
                      : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  }`}
                >
                  <p>{m.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      mine ? "text-white/70" : "text-slate-400"
                    }`}
                  >
                    {new Date(m.createdAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
        <input
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
          value={text}
          placeholder="Type a message…"
          onChange={(e) => {
            setText(e.target.value);
            emitTyping(true);
          }}
          onBlur={() => emitTyping(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <button
          type="button"
          className="rounded-xl bg-brand-light px-4 py-2 text-sm font-semibold text-white hover:bg-brand"
          onClick={() => void send()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
