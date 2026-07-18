"use client";

import { PageHeader } from "@/components/dashboard/DashboardUI";
import { ChatInbox } from "@/components/chat/ChatInbox";

export default function RecruiterMessagesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Chat with candidates who applied to your jobs."
      />
      <ChatInbox basePath="/recruiter/messages" />
    </div>
  );
}
