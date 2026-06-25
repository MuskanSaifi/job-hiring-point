import { connectDB } from "@/lib/db";
import { listCategoriesWithLiveCounts } from "@/lib/category-queries";
import { Job } from "@/models/Job";
import { HomeView } from "@/components/home/HomeView";
import { expireStaleFeaturedJobs } from "@/services/featured-jobs.service";

export default async function HomePage() {
  try {
    await connectDB();
    await expireStaleFeaturedJobs();
    const [rawCategories, rawJobs] = await Promise.all([
      listCategoriesWithLiveCounts(),
      Job.find({ status: "published" })
        .sort({ isFeatured: -1, featuredExpiry: -1, createdAt: -1 })
        .limit(8)
        .populate("companyId", "name")
        .select(
          "title location experienceMinYears requiredSkills createdAt companyId salaryMin salaryMax isFeatured featuredExpiry"
        )
        .lean(),
    ]);

    const categories = rawCategories.map((c) => ({
      _id: String(c._id),
      name: c.name,
      slug: c.slug,
      icon: c.icon || "",
      image: c.image || "",
      jobCount: c.jobCount,
      isFeatured: !!c.isFeatured,
    }));

    const popularJobs = rawJobs.map((j) => ({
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
    }));

    return <HomeView categories={categories} popularJobs={popularJobs} />;
  } catch {
    return <HomeView categories={[]} popularJobs={[]} />;
  }
}
