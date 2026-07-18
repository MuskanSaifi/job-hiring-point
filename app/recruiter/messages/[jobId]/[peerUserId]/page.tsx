"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";

export default function RecruiterMessageThreadPage() {
  const params = useParams<{ jobId: string; peerUserId: string }>();
  const { jobId, peerUserId } = params;

  return (
    <div className="space-y-4">
      <Link
        href="/recruiter/messages"
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-light hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to messages
      </Link>
      <ChatThread jobId={jobId} peerUserId={peerUserId} />
    </div>
  );
}
