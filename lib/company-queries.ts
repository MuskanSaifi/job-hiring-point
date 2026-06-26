import { Company } from "@/models/Company";
import { Job } from "@/models/Job";
import mongoose from "mongoose";

export type CompanyWithJobs = {
  _id: string;
  name: string;
  description?: string;
  website?: string;
  industry?: string;
  companySize?: string;
  logoUrl?: string;
  jobCount: number;
};

export async function listCompaniesWithJobCounts(
  limit = 24,
  q = ""
): Promise<CompanyWithJobs[]> {
  const match: Record<string, unknown> = { status: "published" };
  const pipeline: mongoose.PipelineStage[] = [
    { $match: match },
    { $group: { _id: "$companyId", jobCount: { $sum: 1 } } },
    {
      $lookup: {
        from: "companies",
        localField: "_id",
        foreignField: "_id",
        as: "company",
      },
    },
    { $unwind: "$company" },
  ];

  if (q.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    pipeline.push({
      $match: {
        $or: [
          { "company.name": rx },
          { "company.industry": rx },
        ],
      },
    });
  }

  pipeline.push(
    { $sort: { jobCount: -1 } },
    { $limit: limit },
    {
      $project: {
        _id: "$company._id",
        name: "$company.name",
        description: "$company.description",
        website: "$company.website",
        industry: "$company.industry",
        companySize: "$company.companySize",
        logoUrl: "$company.logoUrl",
        jobCount: 1,
      },
    }
  );

  const rows = await Job.aggregate(pipeline);
  return rows.map((r) => ({
    _id: String(r._id),
    name: String(r.name),
    description: r.description ? String(r.description) : undefined,
    website: r.website ? String(r.website) : undefined,
    industry: r.industry ? String(r.industry) : undefined,
    companySize: r.companySize ? String(r.companySize) : undefined,
    logoUrl: r.logoUrl ? String(r.logoUrl) : undefined,
    jobCount: Number(r.jobCount) || 0,
  }));
}

export async function getCompanyById(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const company = await Company.findById(id).lean();
  if (!company) return null;

  const jobCount = await Job.countDocuments({
    companyId: company._id,
    status: "published",
  });

  return {
    _id: String(company._id),
    name: String(company.name),
    description: company.description ? String(company.description) : "",
    website: company.website ? String(company.website) : "",
    industry: company.industry ? String(company.industry) : "",
    companySize: company.companySize ? String(company.companySize) : "",
    logoUrl: company.logoUrl ? String(company.logoUrl) : "",
    jobCount,
  };
}
