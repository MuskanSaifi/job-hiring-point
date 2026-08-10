import type { MetadataRoute } from "next";
import { CAREER_ARTICLES } from "@/lib/career-articles";

const base =
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://localhost:3000";

const STATIC_ROUTES = [
  "",
  "/jobs",
  "/companies",
  "/apply",
  "/hire",
  "/login",
  "/register",
  "/pricing",
  "/pricing/job-seekers",
  "/pricing/recruiters",
  "/job-seekers",
  "/recruiters",
  "/internships",
  "/remote-jobs",
  "/career-tips",
  "/blog",
  "/resources",
  "/salaries",
  "/help",
  "/faq",
  "/about",
  "/careers",
  "/press",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/refund-policy",
  "/security",
  "/grievance",
  "/delete-account",
  "/accessibility",
  "/site-map",
  "/forgot-password",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticEntries = STATIC_ROUTES.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const articleEntries = CAREER_ARTICLES.map((article) => ({
    url: `${base}/career-tips/${article.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...articleEntries];
}
