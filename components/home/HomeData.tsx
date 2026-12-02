import { unstable_cache } from "next/cache";
import { isDbInCooldown, tryConnectDB } from "@/lib/db";
import { listCategoriesWithLiveCounts } from "@/lib/category-queries";
import { listCompaniesWithJobCounts } from "@/lib/company-queries";
import { Job } from "@/models/Job";
import { loadPublicStats } from "@/lib/public-stats";
import { HomeView } from "@/components/home/HomeView";
import type { HomeCategory, HomeCompany, HomeJob } from "@/components/home/HomeView";

const EMPTY = (
  <HomeView categories={[]} popularJobs={[]} companies={[]} />
);

async function loadHomeData() {
  const conn = await tryConnectDB();
  if (!conn) throw new Error("db-unavailable");

  const [rawCategories, rawJobs, rawCompanies, stats] = await Promise.all([
    listCategoriesWithLiveCounts(),
    Job.find({ status: "published" })
      .sort({ isFeatured: -1, featuredExpiry: -1, createdAt: -1 })
      .limit(8)
      .populate("companyId", "name")
      .select(
        "title location experienceMinYears requiredSkills createdAt companyId salaryMin salaryMax isFeatured featuredExpiry"
      )
      .lean(),
    listCompaniesWithJobCounts(8),
    loadPublicStats(),
  ]);

  return {
    categories: rawCategories.map((c) => ({
      _id: String(c._id),
      name: c.name,
      slug: c.slug,
      icon: c.icon || "",
      image: c.image || "",
      jobCount: c.jobCount,
      isFeatured: !!c.isFeatured,
    })),
    popularJobs: rawJobs.map((j) => ({
      _id: String(j._id),
      title: j.title,
      location: j.location,
      experienceMinYears: j.experienceMinYears ?? 0,
      salaryMin: j.salaryMin,
      salaryMax: j.salaryMax,
      requiredSkills: (j.requiredSkills as string[]) || [],
      isFeatured: !!(j as { isFeatured?: boolean }).isFeatured,
      createdAt:
        j.createdAt instanceof Date
          ? j.createdAt.toISOString()
          : String(j.createdAt),
      companyId: j.companyId
        ? {
            name:
              typeof j.companyId === "object" &&
              j.companyId &&
              "name" in j.companyId
                ? String((j.companyId as { name?: string }).name)
                : undefined,
          }
        : null,
    })),
    companies: rawCompanies,
    jobSeekerCount: stats.jobSeekerCount,
    recruiterCount: stats.recruiterCount,
    jobCount: stats.jobCount,
    companyCount: stats.companyCount,
  };
}

const getCachedHomeData = unstable_cache(loadHomeData, ["home-page-data-v7"], {
  revalidate: 60,
});

export async function HomeData() {
  if (isDbInCooldown()) return EMPTY;

  try {
    const data = await getCachedHomeData();
    return (
      <HomeView
        categories={data.categories}
        popularJobs={data.popularJobs}
        companies={data.companies}
        jobSeekerCount={data.jobSeekerCount}
        recruiterCount={data.recruiterCount}
        jobCount={data.jobCount}
        companyCount={data.companyCount}
      />
    );
  } catch {
    return EMPTY;
  }
}
