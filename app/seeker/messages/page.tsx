"use client";

import { PageHeader } from "@/components/dashboard/DashboardUI";
import { ChatInbox } from "@/components/chat/ChatInbox";

export default function SeekerMessagesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Chat with recruiters about jobs you've applied to."
      />
      <ChatInbox basePath="/seeker/messages" />
    </div>
  );
}
