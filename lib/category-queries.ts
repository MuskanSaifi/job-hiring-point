import { Category } from "@/models/Category";
import { Job } from "@/models/Job";

/** Published jobs per category (live counts from Job collection). */
export async function getLiveJobCountsByCategory(): Promise<Map<string, number>> {
  const rows = await Job.aggregate<{ _id: unknown; count: number }>([
    {
      $match: {
        status: "published",
        categoryId: { $exists: true, $ne: null },
      },
    },
    { $group: { _id: "$categoryId", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.count]));
}

export async function listCategoriesWithLiveCounts() {
  const [cats, countMap] = await Promise.all([
    Category.find().sort({ isFeatured: -1, name: 1 }).lean(),
    getLiveJobCountsByCategory(),
  ]);
  return cats.map((c) => ({
    ...c,
    jobCount: countMap.get(String(c._id)) ?? 0,
  }));
}
