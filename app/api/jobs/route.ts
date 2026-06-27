import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Job } from "@/models/Job";
import { Category } from "@/models/Category";
import { jsonError } from "@/lib/api-helpers";
import { expireStaleFeaturedJobs } from "@/services/featured-jobs.service";
import { jsonList, buildPaginationMeta } from "@/lib/api-response";

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const location = searchParams.get("location") || "";
    const salaryMin = searchParams.get("salaryMin");
    const salaryMax = searchParams.get("salaryMax");
    const experience = searchParams.get("experience");
    const skills = searchParams.get("skills");
    const q = searchParams.get("q");
    const categorySlug = searchParams.get("category");
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 12));
    const skip = (page - 1) * limit;

    await connectDB();
    await expireStaleFeaturedJobs();

    const session = await getSession();

    const filter: Record<string, unknown> = {};

    const isRecruiterView =
      session?.role === "recruiter" && searchParams.get("mine") === "1";

    if (isRecruiterView && session) {
      filter.recruiterId = session.sub;
    } else if (session?.role === "admin" && searchParams.get("all") === "1") {
      /* all statuses */
    } else {
      filter.status = "published";
    }

    if (categorySlug?.trim() && !isRecruiterView) {
      const cat = await Category.findOne({
        slug: categorySlug.trim().toLowerCase(),
      })
        .select("_id")
        .lean();
      if (cat) {
        filter.categoryId = cat._id;
      }
    }

    if (location) {
      filter.location = new RegExp(escapeRegex(location), "i");
    }
    if (salaryMin && !Number.isNaN(Number(salaryMin))) {
      filter.salaryMax = { $gte: Number(salaryMin) };
    }
    if (salaryMax && !Number.isNaN(Number(salaryMax))) {
      filter.salaryMin = { $lte: Number(salaryMax) };
    }
    if (
      experience !== null &&
      experience !== "" &&
      !Number.isNaN(Number(experience))
    ) {
      filter.experienceMinYears = { $lte: Number(experience) };
    }
    if (skills) {
      const list = skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length) {
        filter.requiredSkills = { $in: list };
      }
    }
    if (q && q.trim()) {
      const rx = new RegExp(escapeRegex(q.trim()), "i");
      filter.$or = [{ title: rx }, { location: rx }, { requiredSkills: rx }];
    }

    const jobType = searchParams.get("jobType");
    if (jobType && jobType !== "all") {
      filter.jobType = jobType;
    }

    const sort = isRecruiterView
      ? ({ isFeatured: -1, featuredExpiry: -1, createdAt: -1 } as const)
      : ({ isFeatured: -1, featuredExpiry: -1, createdAt: -1 } as const);

    const [items, total] = await Promise.all([
      Job.find(filter)
        .populate("companyId", "name industry")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select(
          "title location salaryMin salaryMax experienceMinYears requiredSkills status createdAt companyId categoryId descriptionHtml recruiterId moderationNote isFeatured featuredExpiry jobType"
        )
        .lean(),
      Job.countDocuments(filter),
    ]);

    return jsonList(
      { jobs: items, total, page, limit },
      { pagination: buildPaginationMeta(page, limit, total) }
    );
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load jobs", 500);
  }
}
