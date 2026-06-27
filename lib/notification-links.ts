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
  if (type === "payment" && role === "recruiter") {
    return "/recruiter/subscription";
  }
  return null;
}
