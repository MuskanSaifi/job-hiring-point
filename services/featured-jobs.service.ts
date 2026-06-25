import { Job } from "@/models/Job";

/** Clears featured flag when expiry passed (run before listing queries). */
export async function expireStaleFeaturedJobs(now = new Date()) {
  const res = await Job.updateMany(
    { isFeatured: true, featuredExpiry: { $lte: now } },
    { $set: { isFeatured: false } }
  );
  return res.modifiedCount;
}
