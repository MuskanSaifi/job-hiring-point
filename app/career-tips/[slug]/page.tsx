import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/marketing/ContentPage";
import { CAREER_ARTICLES, getCareerArticle } from "@/lib/career-articles";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return CAREER_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getCareerArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function CareerArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getCareerArticle(slug);
  if (!article) notFound();

  return (
    <ContentPage title={article.title} subtitle={article.excerpt}>
      <p className="not-prose text-sm text-slate-500">
        {article.category} · {article.readMinutes} min read
      </p>
      {article.body.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
      <p>
        <Link href="/jobs">Browse jobs</Link> ·{" "}
        <Link href="/career-tips">More career tips</Link> ·{" "}
        <Link href="/register">Create your profile</Link>
      </p>
    </ContentPage>
  );
}
