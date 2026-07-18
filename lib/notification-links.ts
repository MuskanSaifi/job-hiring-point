export function notificationHref(
  type: string,
  meta: Record<string, unknown> | undefined,
  role: string
): string | null {
  if (!meta) return null;
  const jobId = meta.jobId as string | undefined;
  const applicationId = meta.applicationId as string | undefined;

  if (type === "application_received" && jobId && role === "recruiter") {
    return `/recruiter/jobs/${jobId}/applicants`;
  }
  if (type === "application_status" && jobId && role === "job_seeker") {
    return `/jobs/${jobId}`;
  }
  if (type === "application_status" && applicationId && role === "job_seeker") {
    return "/seeker/applications";
  }
  const peerUserId = (meta.peerUserId ?? meta.fromUserId) as string | undefined;
  if (type === "chat_message" && jobId && peerUserId) {
    if (role === "job_seeker") {
      return `/seeker/messages/${jobId}/${peerUserId}`;
    }
    if (role === "recruiter") {
      return `/recruiter/messages/${jobId}/${peerUserId}`;
    }
  }
  if (type === "payment" && role === "recruiter") {
    return "/recruiter/subscription";
  }
  return null;
}
