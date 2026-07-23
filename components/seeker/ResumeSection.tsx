"use client";

import { useMemo, useState } from "react";
import { FileText, Sparkles, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import type { ParsedResumeFields } from "@/lib/resume-parse";

type ResumeSectionProps = {
  resumeFilename?: string;
  busy: boolean;
  embedded?: boolean;
  onUpload: (file: File) => Promise<void>;
  onApplyFields: (fields: ParsedResumeFields, selected: Record<string, boolean>) => void;
};

type FieldKey =
  | "phone"
  | "location"
  | "headline"
  | "skills"
  | "experienceYears"
  | "experienceSummary"
  | "education";

const FIELD_LABELS: Record<FieldKey, string> = {
  phone: "Phone",
  location: "Location",
  headline: "Headline",
  skills: "Skills",
  experienceYears: "Years of experience",
  experienceSummary: "Experience summary",
  education: "Education",
};

function isPdfFilename(name?: string) {
  return (name ?? "").toLowerCase().endsWith(".pdf");
}

function formatFieldPreview(key: FieldKey, fields: ParsedResumeFields): string {
  switch (key) {
    case "phone":
      return fields.phone ?? "";
    case "location":
      return fields.location ?? "";
    case "headline":
      return fields.headline ?? "";
    case "skills":
      return (fields.skills ?? []).join(", ");
    case "experienceYears":
      return fields.experienceYears != null ? String(fields.experienceYears) : "";
    case "experienceSummary":
      return fields.experienceSummary?.slice(0, 200) ?? "";
    case "education":
      return (fields.education ?? [])
        .map((e) => `${e.degree} — ${e.institution}${e.year ? ` (${e.year})` : ""}`)
        .join("; ");
    default:
      return "";
  }
}

function defaultSelection(fields: ParsedResumeFields): Record<FieldKey, boolean> {
  return {
    phone: !!fields.phone,
    location: !!fields.location,
    headline: !!fields.headline,
    skills: !!fields.skills?.length,
    experienceYears: fields.experienceYears != null,
    experienceSummary: !!fields.experienceSummary,
    education: !!fields.education?.length,
  };
}

export function ResumeSection({
  resumeFilename,
  busy,
  embedded,
  onUpload,
  onApplyFields,
}: ResumeSectionProps) {
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState<ParsedResumeFields | null>(null);
  const [selected, setSelected] = useState<Record<FieldKey, boolean>>({
    phone: true,
    location: true,
    headline: true,
    skills: true,
    experienceYears: true,
    experienceSummary: true,
    education: true,
  });

  const hasResume = !!resumeFilename;
  const pdfPreview = isPdfFilename(resumeFilename);
  const previewUrl = "/api/seeker/resume/download?inline=1";

  const availableKeys = useMemo(() => {
    if (!parsed) return [] as FieldKey[];
    return (Object.keys(FIELD_LABELS) as FieldKey[]).filter((key) => {
      const preview = formatFieldPreview(key, parsed);
      return preview.trim().length > 0;
    });
  }, [parsed]);

  async function extractFromResume() {
    setParsing(true);
    try {
      const res = await fetch("/api/seeker/resume/parse", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not read resume");
        return;
      }
      const fields = (data.fields ?? {}) as ParsedResumeFields;
      setParsed(fields);
      setSelected(defaultSelection(fields));
      const keys = (Object.keys(FIELD_LABELS) as FieldKey[]).filter(
        (key) => formatFieldPreview(key, fields).trim().length > 0
      );
      if (keys.length === 0) {
        toast.error(data.message || "No details found in resume");
      } else {
        toast.success("Resume details extracted — select fields to fill profile");
      }
    } catch {
      toast.error("Could not extract resume details");
    } finally {
      setParsing(false);
    }
  }

  function applySelected() {
    if (!parsed) return;
    const keys = (Object.keys(FIELD_LABELS) as FieldKey[]).filter(
      (k) => formatFieldPreview(k, parsed).trim().length > 0
    );
    const anySelected = keys.some((k) => selected[k]);
    if (!anySelected) {
      toast.error("Select at least one field to apply");
      return;
    }
    onApplyFields(parsed, selected);
    toast.success("Applied to profile form — review and click Save profile");
  }

  return (
    <div className={embedded ? "" : "mt-10 max-w-3xl"}>
      {!embedded ? (
        <>
          <h2 className="text-lg font-semibold text-slate-900">Resume</h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload PDF or Word (max 5 MB). Preview your file and auto-fill profile from resume
            details.
          </p>
        </>
      ) : (
        <p className="text-sm text-slate-500">
          Upload PDF or Word (max 5 MB). Preview your file and auto-fill profile from resume
          details.
        </p>
      )}

      <input
        type="file"
        accept=".pdf,.doc,.docx"
        disabled={busy}
        className="mt-3 block text-sm text-slate-700"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setParsed(null);
            void onUpload(file);
          }
          e.target.value = "";
        }}
      />

      {hasResume ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
              <FileText className="size-4" />
              {resumeFilename}
            </span>
            <a
              href="/api/seeker/resume/download"
              className="font-medium text-brand-light hover:underline"
            >
              Download
            </a>
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              className="text-slate-600 hover:underline"
            >
              Open in new tab
            </a>
          </div>

          {pdfPreview ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                Resume preview
              </div>
              <iframe
                title="Resume preview"
                src={previewUrl}
                className="h-[min(70vh,520px)] w-full bg-white"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Word document uploaded. Inline preview works best with PDF — use Download or Open
              in new tab. Auto-fill still works for DOCX.
            </div>
          )}

          <div className="rounded-xl border border-brand-100 bg-brand-50/40 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-brand">Auto-fill profile from resume</p>
                <p className="mt-1 text-sm text-slate-600">
                  We read phone, location, skills, experience, education and more — you choose
                  what to copy into your profile.
                </p>
              </div>
              <button
                type="button"
                disabled={busy || parsing}
                onClick={() => void extractFromResume()}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-light px-4 py-2 text-sm font-semibold text-white hover:bg-brand disabled:opacity-50"
              >
                {parsing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {parsing ? "Reading resume…" : "Extract details"}
              </button>
            </div>

            {parsed && availableKeys.length > 0 ? (
              <div className="mt-4 space-y-3">
                {parsed.email ? (
                  <p className="text-xs text-slate-500">
                    Email found in resume: <strong>{parsed.email}</strong> (account email is
                    separate)
                  </p>
                ) : null}
                <ul className="space-y-2">
                  {availableKeys.map((key) => (
                    <li
                      key={key}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                      <label className="flex cursor-pointer items-start gap-2">
                        <input
                          type="checkbox"
                          checked={selected[key]}
                          onChange={(e) =>
                            setSelected((prev) => ({ ...prev, [key]: e.target.checked }))
                          }
                          className="mt-1 size-4 rounded border-slate-300 text-brand-light"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="font-medium text-slate-800">{FIELD_LABELS[key]}</span>
                          <span className="mt-0.5 block text-slate-600">
                            {formatFieldPreview(key, parsed)}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={busy}
                  onClick={applySelected}
                  className="rounded-lg border border-brand-light bg-white px-4 py-2 text-sm font-semibold text-brand-light hover:bg-brand-50 disabled:opacity-50"
                >
                  Apply selected to profile
                </button>
              </div>
            ) : parsed ? (
              <p className="mt-3 text-sm text-slate-600">
                No structured fields detected. Try a text-based PDF/DOCX with clear sections.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
