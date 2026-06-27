"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { RecruiterChatPanel } from "@/components/recruiter/RecruiterChatPanel";

const statuses = [
  "applied",
  "shortlisted",
  "rejected",
  "interview_scheduled",
  "hired",
] as const;

type ApplicantRow = {
  _id: string;
  status: string;
  coverLetter?: string;
  interviewAt?: string;
  interviewNotes?: string;
  recruiterNotes?: string;
  createdAt?: string;
  seekerId?: { _id?: string; name?: string; email?: string };
  profile?: {
    headline?: string;
    skills?: string[];
    experienceYears?: number;
    location?: string;
    resumeFilename?: string;
  };
};

export default function ApplicantsPage() {
  const params = useParams();
  const jobId = params.id as string;
  const [rows, setRows] = useState<ApplicantRow[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [interviewDraft, setInterviewDraft] = useState<Record<string, string>>({});
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch(`/api/recruiter/jobs/${jobId}/applicants`, {
      credentials: "include",
    });
    const data = await res.json();
    setRows(data.applications || []);
  }

  useEffect(() => {
    void load();
  }, [jobId]);

  async function loadDetail(applicationId: string) {
    const res = await fetch(`/api/recruiter/applications/${applicationId}/seeker`, {
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) return;
    setRows((prev) =>
      prev.map((r) =>
        r._id === applicationId
          ? {
              ...r,
              coverLetter: data.application?.coverLetter,
              recruiterNotes: data.application?.recruiterNotes,
              profile: data.profile,
              seekerId: {
                ...r.seekerId,
                _id: data.seekerId,
              },
            }
          : r
      )
    );
  }

  async function updateStatus(
    applicationId: string,
    status: (typeof statuses)[number],
    extra?: { interviewAt?: string; recruiterNotes?: string }
  ) {
    const res = await fetch(`/api/recruiter/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed");
      return;
    }
    toast.success("Updated");
    void load();
  }

  async function saveNotes(applicationId: string) {
    const res = await fetch(`/api/recruiter/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ recruiterNotes: notesDraft[applicationId] ?? "" }),
    });
    if (!res.ok) {
      toast.error("Could not save notes");
      return;
    }
    toast.success("Notes saved");
  }

  return (
    <div>
      <p className="text-sm text-brand-light">
        <Link href="/recruiter/jobs">← Jobs</Link>
      </p>
      <h1 className="mt-2 text-2xl font-bold">Applicants</h1>
      <p className="mt-1 text-sm text-slate-500">
        Review profiles, download resumes, update status, and chat with candidates.
      </p>

      <ul className="mt-6 flex flex-col gap-4">
        {rows.map((r) => {
          const seekerId = r.seekerId?._id ?? "";
          const isOpen = expanded === r._id;

          return (
            <li
              key={r._id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{r.seekerId?.name}</p>
                  <p className="text-sm text-slate-500">{r.seekerId?.email}</p>
                  {r.profile?.headline ? (
                    <p className="mt-1 text-sm text-slate-600">{r.profile.headline}</p>
                  ) : null}
                  <p className="mt-2 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-600">
                    {r.status.replace(/_/g, " ")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = isOpen ? null : r._id;
                      setExpanded(next);
                      if (next) void loadDetail(r._id);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                  >
                    {isOpen ? "Hide profile" : "View profile"}
                  </button>
                  <a
                    href={`/api/recruiter/applications/${r._id}/resume`}
                    className="rounded-lg bg-brand-light px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand"
                  >
                    Download resume
                  </a>
                </div>
              </div>

              {isOpen ? (
                <div className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  {r.profile?.skills?.length ? (
                    <p>
                      <strong>Skills:</strong> {r.profile.skills.join(", ")}
                    </p>
                  ) : null}
                  {r.profile?.experienceYears != null ? (
                    <p className="mt-1">
                      <strong>Experience:</strong> {r.profile.experienceYears} years
                    </p>
                  ) : null}
                  {r.coverLetter ? (
                    <p className="mt-2 rounded-lg bg-slate-50 p-3">
                      <strong>Cover letter:</strong> {r.coverLetter}
                    </p>
                  ) : null}
                  <label className="mt-3 block text-xs font-semibold text-slate-500">
                    Internal notes
                    <textarea
                      rows={2}
                      value={notesDraft[r._id] ?? r.recruiterNotes ?? ""}
                      onChange={(e) =>
                        setNotesDraft((d) => ({ ...d, [r._id]: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 font-normal"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => void saveNotes(r._id)}
                    className="mt-1 text-xs font-semibold text-brand-light hover:underline"
                  >
                    Save notes
                  </button>
                  {seekerId ? (
                    <RecruiterChatPanel
                      jobId={jobId}
                      peerUserId={seekerId}
                      peerLabel={r.seekerId?.name ?? "candidate"}
                    />
                  ) : null}
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {statuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (s === "interview_scheduled") {
                        const when = interviewDraft[r._id];
                        if (!when) {
                          toast.error("Pick interview date/time first");
                          return;
                        }
                        void updateStatus(r._id, s, { interviewAt: when });
                      } else {
                        void updateStatus(r._id, s);
                      }
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize ${
                      r.status === s
                        ? "border-brand-light bg-brand-50 text-brand"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {s.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
              <input
                type="datetime-local"
                value={interviewDraft[r._id] ?? ""}
                onChange={(e) =>
                  setInterviewDraft((d) => ({ ...d, [r._id]: e.target.value }))
                }
                className="mt-2 rounded-lg border border-slate-200 px-2 py-1 text-xs"
              />
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && (
        <p className="mt-8 text-center text-slate-500">No applicants yet.</p>
      )}
    </div>
  );
}
