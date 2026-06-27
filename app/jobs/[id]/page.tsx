import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Job } from "@/models/Job";
import { JobDetailActions } from "./JobDetailActions";
import { JobSkillMatch } from "@/components/jobs/JobSkillMatch";
import { JobChatPanel } from "@/components/jobs/JobChatPanel";
import { SimilarJobs } from "@/components/jobs/SimilarJobs";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  await connectDB();
  const job = await Job.findOne({ _id: id, status: "published" })
    .select("title location salaryMin salaryMax descriptionHtml")
    .lean();
  if (!job) {
    return { title: "Job not found" };
  }
  const plain = String(job.descriptionHtml || "")
    .replace(/<[^>]+>/g, " ")
    .slice(0, 160);
  return {
    title: job.title,
    description: `${job.location} · ₹${job.salaryMin}-${job.salaryMax}. ${plain}`,
    openGraph: {
      title: job.title,
      description: plain,
    },
  };
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const job = await Job.findOne({ _id: id, status: "published" })
    .populate("companyId")
    .lean();

  if (!job) {
    notFound();
  }

  const company = job.companyId as {
    _id?: { toString(): string };
    name?: string;
    description?: string;
  } | null;
  const companyId = company?._id ? String(company._id) : null;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm text-indigo-600">
        <Link href="/jobs">← All jobs</Link>
      </p>
      <h1 className="mt-4 text-3xl font-bold">{job.title}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        {companyId && company?.name ? (
          <Link href={`/companies/${companyId}`} className="text-brand-light hover:underline">
            {company.name}
          </Link>
        ) : (
          company?.name
        )}{" "}
        · {job.location}
      </p>
      <p className="mt-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
        ₹{job.salaryMin.toLocaleString()} – ₹{job.salaryMax.toLocaleString()} ·
        Exp: {job.experienceMinYears}+ yrs
      </p>
      {job.requiredSkills?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {job.requiredSkills.map((s: string) => (
            <span
              key={s}
              className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"
            >
              {s}
            </span>
          ))}
        </div>
      ) : null}

      <JobDetailActions jobId={String(job._id)} />

      <JobSkillMatch jobId={String(job._id)} />
      <JobChatPanel
        jobId={String(job._id)}
        recruiterId={String(job.recruiterId)}
      />

      <div
        className="job-html mt-10 border-t border-slate-200 pt-8 text-slate-800 dark:border-slate-700 dark:text-slate-100 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-4 [&_p]:mt-2"
        dangerouslySetInnerHTML={{ __html: job.descriptionHtml }}
      />
      <SimilarJobs jobId={String(job._id)} />
    </article>
  );
}
