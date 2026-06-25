import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Category } from "@/models/Category";
import { listCategoriesWithLiveCounts } from "@/lib/category-queries";
import { slugify } from "@/lib/slug";

export async function GET() {
  try {
    await connectDB();
    const categories = await listCategoriesWithLiveCounts();
    return jsonOk({ categories });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load categories", 500);
  }
}

export async function POST(req: Request) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const body = await req.json();
  const {
    name,
    slug: slugInput,
    icon,
    image,
    iconPublicId,
    imagePublicId,
    isFeatured,
    jobCount,
  } = body as {
    name?: string;
    slug?: string;
    icon?: string;
    image?: string;
    iconPublicId?: string;
    imagePublicId?: string;
    isFeatured?: boolean;
    jobCount?: number;
  };

  if (!name?.trim()) {
    return jsonError("name is required");
  }

  const slug = slugInput?.trim() ? slugify(slugInput) : slugify(name);
  if (!slug) {
    return jsonError("Invalid slug");
  }

  await connectDB();
  try {
    const cat = await Category.create({
      name: name.trim(),
      slug,
      icon: icon ?? "",
      image: image ?? "",
      iconPublicId: iconPublicId ?? "",
      imagePublicId: imagePublicId ?? "",
      jobCount: typeof jobCount === "number" ? jobCount : 0,
      isFeatured: Boolean(isFeatured),
    });
    return jsonOk({ category: cat.toObject() });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      return jsonError("Slug already exists", 409);
    }
    throw e;
  }
}
