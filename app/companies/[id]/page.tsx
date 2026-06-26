import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCompanyById } from "@/lib/company-queries";
import { Job } from "@/models/Job";
import { JobListCard } from "@/components/jobs/JobListCard";
import { Building2, Globe, Users } from "lucide-react";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  await connectDB();
  const company = await getCompanyById(id);
  if (!company) return { title: "Company not found" };
  return {
    title: `${company.name} — Jobs & Careers`,
    description: company.description?.slice(0, 160) || `View jobs at ${company.name}`,
  };
}

export default async function CompanyProfilePage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const company = await getCompanyById(id);
  if (!company) notFound();

  const jobs = await Job.find({ companyId: id, status: "published" })
    .sort({ isFeatured: -1, createdAt: -1 })
    .populate("companyId", "name industry")
    .lean();

  const jobCards = jobs.map((j) => ({
    _id: String(j._id),
    title: j.title,
    location: j.location,
    salaryMin: j.salaryMin,
    salaryMax: j.salaryMax,
    experienceMinYears: j.experienceMinYears ?? 0,
    isFeatured: !!(j as { isFeatured?: boolean }).isFeatured,
    requiredSkills: (j.requiredSkills as string[]) || [],
    createdAt: j.createdAt instanceof Date ? j.createdAt.toISOString() : String(j.createdAt),
    companyId: { name: company.name, industry: company.industry },
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-8 md:py-10">
          <p className="text-sm text-brand-light">
            <Link href="/companies">← All companies</Link>
          </p>
          <div className="mt-4 flex flex-wrap items-start gap-5">
            <div className="flex size-20 items-center justify-center rounded-2xl bg-brand-50 text-2xl font-bold text-brand-light">
              {company.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={company.logoUrl} alt="" className="size-full rounded-2xl object-cover" />
              ) : (
                company.name.slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">{company.name}</h1>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
                {company.industry ? (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="size-4" /> {company.industry}
                  </span>
                ) : null}
                {company.companySize ? (
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-4" /> {company.companySize} employees
                  </span>
                ) : null}
                {company.website ? (
                  <a
                    href={company.website.startsWith("http") ? company.website : `https://${company.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-light hover:underline"
                  >
                    <Globe className="size-4" /> Website
                  </a>
                ) : null}
              </div>
              <p className="mt-3 text-sm font-semibold text-brand">
                {company.jobCount} open {company.jobCount === 1 ? "position" : "positions"}
              </p>
            </div>
          </div>
          {company.description ? (
            <p className="mt-6 leading-relaxed text-slate-600">{company.description}</p>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8">
        <h2 className="text-xl font-bold text-slate-900">Jobs at {company.name}</h2>
        {jobCards.length === 0 ? (
          <p className="mt-4 text-slate-500">No open positions right now. Check back soon.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {jobCards.map((job) => (
              <JobListCard key={job._id} job={job} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
