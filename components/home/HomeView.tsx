import Image from "next/image";
import Link from "next/link";
import { HeroSearch } from "./HeroSearch";
import { StatsBar, HeroQuickStats } from "./StatsBar";
import { FeaturedJobsCarousel } from "./FeaturedJobsCarousel";
import { WhyChoose } from "./WhyChoose";
import { Testimonials } from "./Testimonials";
import { MobileAppPromo } from "./MobileAppPromo";
import { RecentActivity } from "./RecentActivity";
import { CategoryTile } from "./CategoryTile";
import { Briefcase, Building2, Sparkles } from "lucide-react";
import { AudienceCounters } from "./AudienceCounters";
import { formatStat, PUBLIC_STAT_PREFIX } from "@/lib/public-stats";

export type HomeCategory = {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  image: string;
  jobCount: number;
  isFeatured: boolean;
};

export type HomeJob = {
  _id: string;
  title: string;
  location: string;
  experienceMinYears: number;
  salaryMin: number;
  salaryMax: number;
  requiredSkills: string[];
  jobType?: string;
  createdAt: string;
  isFeatured?: boolean;
  companyId?: { name?: string } | null;
};

export type HomeCompany = {
  _id: string;
  name: string;
  jobCount: number;
  logoUrl?: string;
};

const COMPANIES_FALLBACK = [
  "Google",
  "Microsoft",
  "Amazon",
  "Infosys",
  "TCS",
  "Wipro",
  "Deloitte",
];

const AVATARS = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop",
];

const HERO_IMAGE = "/assets/hero-woman.png";

export function HomeView({
  categories,
  popularJobs,
  companies = [],
  jobSeekerCount = PUBLIC_STAT_PREFIX.jobSeekers,
  recruiterCount = PUBLIC_STAT_PREFIX.recruiters,
  jobCount = PUBLIC_STAT_PREFIX.activeJobs,
  companyCount = PUBLIC_STAT_PREFIX.companies,
}: {
  categories: HomeCategory[];
  popularJobs: HomeJob[];
  companies?: HomeCompany[];
  jobSeekerCount?: number;
  recruiterCount?: number;
  jobCount?: number;
  companyCount?: number;
}) {
  const displayCats = categories.slice(0, 8);
  const displayCompanies =
    companies.length > 0
      ? companies.slice(0, 7)
      : COMPANIES_FALLBACK.map((name) => ({ _id: name, name, jobCount: 0 }));

  return (
    <div className="overflow-x-hidden bg-white text-slate-900">
      {/* Hero + overlapping search */}
      <div className="relative overflow-hidden pb-6 md:pb-8">
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute right-0 top-0 h-[420px] w-[55%] opacity-[0.35] [background-image:radial-gradient(#94a3b8_1.2px,transparent_1.2px)] [background-size:22px_22px]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-8 top-16 hidden h-[420px] w-[420px] rounded-full bg-sky-100/70 md:block lg:-right-16 lg:h-[480px] lg:w-[480px]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-[8%] top-24 h-64 w-64 rounded-full bg-blue-50/80"
            aria-hidden
          />

          <div className="relative mx-auto max-w-6xl px-4 pb-2 pt-10 md:pb-4 md:pt-14">
            <div className="grid gap-10 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-x-8 lg:gap-y-0">
              <div className="relative z-10 order-1 max-w-xl lg:col-start-1 lg:row-start-1">
                <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl md:text-5xl lg:text-[3.25rem]">
                  Find Your Dream Job
                  <br />
                  <span className="text-brand-light">Build Your Future</span>
                </h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-slate-500 md:text-[1.05rem]">
                  Explore thousands of job opportunities from top companies and
                  take the next step in your career.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    href="/jobs"
                    className="inline-flex items-center rounded-xl bg-brand-light px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-light/25 transition hover:bg-brand"
                  >
                    Browse Jobs
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center rounded-xl border-2 border-brand-200 bg-white px-5 py-2.5 text-sm font-bold text-brand transition hover:border-brand-light hover:bg-brand-50"
                  >
                    Create Profile
                  </Link>
                </div>
                <HeroQuickStats jobCount={jobCount} companyCount={companyCount} />
              </div>

              <div className="relative z-10 order-2 mx-auto w-full max-w-[300px] sm:order-3 sm:max-w-[360px] lg:order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mx-0 lg:max-w-[440px] lg:justify-self-end">
                <div className="relative aspect-[3/4] w-full sm:aspect-[4/5]">
                  <div
                    className="absolute bottom-2 left-1/2 aspect-square w-full max-w-full -translate-x-1/2 rounded-full bg-brand-100/60"
                    aria-hidden
                  />
                  <div className="relative z-10 h-full overflow-hidden rounded-[1.75rem] border border-brand-100/50 bg-white shadow-lg shadow-brand/10">
                    <Image
                      src={HERO_IMAGE}
                      alt="Young professional with laptop ready for career opportunities"
                      fill
                      priority
                      className="object-contain object-bottom"
                      sizes="(max-width: 1024px) 90vw, 440px"
                    />
                  </div>

                  <AudienceCounters
                    jobSeekerCount={jobSeekerCount}
                    recruiterCount={recruiterCount}
                  />

                  <div className="absolute -left-3 top-[22%] z-20 hidden rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
                    <Briefcase className="size-7 text-brand-light" />
                    <p className="mt-1.5 text-xs font-bold text-slate-900 md:text-sm">
                      {formatStat(jobCount)} Jobs Available
                    </p>
                  </div>
                  <div className="absolute -right-3 top-[28%] z-20 hidden rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
                    <Building2 className="size-7 text-brand-light" />
                    <p className="mt-1.5 text-xs font-bold text-slate-900 md:text-sm">
                      {formatStat(companyCount)} Top Companies
                    </p>
                  </div>
                  <div className="absolute bottom-[30%] -right-3 z-20 hidden rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
                    <div className="flex -space-x-2">
                      {AVATARS.map((src, i) => (
                        <div
                          key={i}
                          className="relative size-7 overflow-hidden rounded-full ring-2 ring-white md:size-8"
                        >
                          <Image
                            src={src}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="32px"
                          />
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-900 md:text-sm">
                      {formatStat(jobSeekerCount)} Happy Candidates
                    </p>
                  </div>
                </div>
              </div>

              {/* Badges ke neeche + image par overlap */}
              <div className="relative z-40 order-3 mt-2 sm:mt-2 md:mt-0 lg:order-3 lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:mt-12 xl:mt-14">
                <div className="w-full max-w-5xl">
                  <HeroSearch />
                </div>
              </div>


            </div>
          </div>
        </section>

        <StatsBar
          jobCount={jobCount}
          companyCount={companyCount}
          candidateCount={jobSeekerCount}
        />
      </div>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-6xl px-4 pb-12 pt-8 md:pb-14 md:pt-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-light">Browse</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl md:text-3xl">
              Explore Top Categories
            </h2>
          </div>
          <Link
            href="/jobs"
            className="shrink-0 text-sm font-semibold text-brand-light transition hover:text-brand"
          >
            View all categories →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {displayCats.map((cat) => (
            <CategoryTile key={cat._id} {...cat} />
          ))}
          {displayCats.length < 8 && (
            <Link
              href="/jobs"
              className="flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 p-4 text-center transition hover:border-brand-light hover:bg-brand-50"
            >
              <Sparkles className="size-8 text-brand-light" />
              <p className="mt-2 font-semibold text-slate-800">View All</p>
            </Link>
          )}
        </div>
        {categories.length === 0 && (
          <p className="mt-8 text-center text-sm text-slate-500">
            Categories will appear once an admin adds them.
          </p>
        )}
      </section>

      {/* Featured Jobs */}
      <section className="overflow-hidden border-y border-slate-100 bg-slate-50/50 py-14">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-light">Hot picks</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl md:text-3xl">
              Featured Jobs
            </h2>
          </div>
          <Link
            href="/jobs"
            className="text-sm font-semibold text-brand-light transition hover:text-brand"
          >
            View all jobs →
          </Link>
        </div>
        <FeaturedJobsCarousel jobs={popularJobs} />
      </section>

      {/* Companies */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-light">Hiring now</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl md:text-3xl">
              Top Companies Hiring
            </h2>
          </div>
          <Link
            href="/companies"
            className="text-sm font-semibold text-brand-light transition hover:text-brand"
          >
            View all companies →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {displayCompanies.map((c) => {
            const href = c._id.length > 10 ? `/companies/${c._id}` : "/companies";
            return (
              <Link
                key={c._id}
                href={href}
                className="flex h-14 items-center justify-center rounded-xl border border-slate-100 bg-white px-3 text-center text-xs font-bold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md sm:h-16 sm:text-sm"
              >
                {c.name}
              </Link>
            );
          })}
        </div>
      </section>

      <WhyChoose />
      <Testimonials />
      <MobileAppPromo />
      <RecentActivity />
    </div>
  );
}
