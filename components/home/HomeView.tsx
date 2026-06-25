import Image from "next/image";
import Link from "next/link";
import { HeroSearch } from "./HeroSearch";
import { StatsBar, HeroQuickStats } from "./StatsBar";
import { FeaturedJobsCarousel } from "./FeaturedJobsCarousel";
import { WhyChoose } from "./WhyChoose";
import { Testimonials } from "./Testimonials";
import { MobileAppPromo } from "./MobileAppPromo";
import { RecentActivity } from "./RecentActivity";
import { Briefcase, Building2, Sparkles } from "lucide-react";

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
  createdAt: string;
  isFeatured?: boolean;
  companyId?: { name?: string } | null;
};

const COMPANIES = [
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

export function HomeView({
  categories,
  popularJobs,
}: {
  categories: HomeCategory[];
  popularJobs: HomeJob[];
}) {
  const displayCats = categories.slice(0, 8);

  return (
    <div className="bg-white text-slate-900">
      {/* Hero + overlapping search */}
      <div className="relative bg-brand-50 pb-6 md:pb-8">
        <section className="relative">
          <div
            className="pointer-events-none absolute right-0 top-0 h-[420px] w-[55%] opacity-[0.35] [background-image:radial-gradient(#94a3b8_1.2px,transparent_1.2px)] [background-size:22px_22px]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-24 top-16 h-[480px] w-[480px] rounded-full bg-sky-100/70"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-[8%] top-24 h-64 w-64 rounded-full bg-blue-50/80"
            aria-hidden
          />

          <div className="relative mx-auto max-w-6xl px-4 pb-2 pt-10 md:pb-4 md:pt-14">
            <div className="grid gap-10 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-x-8 lg:gap-y-0">
              <div className="relative z-10 order-1 max-w-xl lg:col-start-1 lg:row-start-1">
                <h1 className="text-[2.5rem] font-extrabold leading-[1.1] tracking-tight text-slate-900 md:text-5xl lg:text-[3.25rem]">
                  Find Your Dream Job
                  <br />
                  <span className="text-brand-light">Build Your Future</span>
                </h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-slate-500 md:text-[1.05rem]">
                  Explore thousands of job opportunities from top companies and
                  take the next step in your career.
                </p>
                <HeroQuickStats />
              </div>

              <div className="relative z-10 order-3 mx-auto w-full max-w-[440px] lg:order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mx-0 lg:justify-self-end">
                <div className="relative aspect-[4/5] w-full">
                  <div
                    className="absolute bottom-2 left-1/2 aspect-square w-[112%] -translate-x-1/2 rounded-full bg-sky-200/50"
                    aria-hidden
                  />
                  <div className="relative z-10 h-full overflow-hidden rounded-[1.75rem] ">
                    <Image
                      src="/assets/hero-img.png"
                      alt="Professional with laptop"
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 1024px) 100vw, 440px"
                      priority
                    />
                  </div>

                  <div className="absolute -left-3 top-[6%] z-20 hidden rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
                    <Briefcase className="size-7 text-blue-600" />
                    <p className="mt-1.5 text-xs font-bold text-slate-900 md:text-sm">
                      10K+ Jobs Available
                    </p>
                  </div>
                  <div className="absolute -right-3 top-[28%] z-20 hidden rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
                    <Building2 className="size-7 text-blue-600" />
                    <p className="mt-1.5 text-xs font-bold text-slate-900 md:text-sm">
                      500+ Top Companies
                    </p>
                  </div>
                  <div className="absolute bottom-[30%] -right-30 z-20 hidden rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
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
                      8K+ Happy Candidates
                    </p>
                  </div>
                </div>
              </div>

              {/* Badges ke neeche + image par overlap */}
              <div className="relative z-40 order-2 mt-4 sm:mt-2 md:mt-0 lg:order-3 lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:mt-12 xl:mt-14">
                <div className="w-full max-w-5xl lg:mr-auto lg:-translate-x-6 xl:-translate-x-8">
                  <HeroSearch />
                </div>
              </div>


            </div>
          </div>
        </section>

        <StatsBar />
      </div>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-6xl px-4 pb-12 pt-8 md:pb-14 md:pt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Explore Top Categories
          </h2>
          <Link
            href="/jobs"
            className="shrink-0 text-sm font-semibold text-blue-600 hover:underline"
          >
            View all categories →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {displayCats.map((cat) => (
            <Link
              key={cat._id}
              href={`/jobs?category=${encodeURIComponent(cat.slug)}`}
              className="group relative flex min-h-[150px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition hover:border-brand-200 hover:shadow-md"
            >
              {cat.image ? (
                <>
                  <Image
                    src={cat.image}
                    alt=""
                    fill
                    className="z-0 object-cover opacity-0 transition duration-300 group-hover:opacity-100"
                    sizes="200px"
                  />
                  <div className="absolute inset-0 z-[1] bg-slate-900/50 opacity-0 transition group-hover:opacity-100" />
                </>
              ) : null}
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-light transition group-hover:ring-2 group-hover:ring-brand-light/30 ${cat.image ? "group-hover:bg-white/95" : "group-hover:bg-brand-100"}`}
                >
                  {cat.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.icon}
                      alt=""
                      className="size-9 object-contain"
                    />
                  ) : (
                    <Briefcase className="size-7" />
                  )}
                </div>
                <p
                  className={`font-bold text-slate-900 ${cat.image ? "group-hover:text-white" : "group-hover:text-brand"}`}
                >
                  {cat.name}
                </p>
                <p
                  className={`text-xs text-slate-500 ${cat.image ? "group-hover:text-white/90" : "group-hover:text-brand-light"}`}
                >
                  {cat.jobCount.toLocaleString()} Jobs
                </p>
              </div>
            </Link>
          ))}
          {displayCats.length < 8 && (
            <Link
              href="/jobs"
              className="flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center transition hover:border-blue-300 hover:bg-blue-50/30"
            >
              <Sparkles className="size-8 text-blue-500" />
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
      <section className="border-y border-slate-100 bg-slate-50/50 py-14">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Featured Jobs
          </h2>
          <Link
            href="/jobs"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View all jobs →
          </Link>
        </div>
        <FeaturedJobsCarousel jobs={popularJobs} />
      </section>

      {/* Companies */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Top Companies Hiring
          </h2>
          <Link
            href="/jobs"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View all companies →
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-4 md:justify-between">
          {COMPANIES.map((name) => (
            <div
              key={name}
              className="flex h-16 min-w-[120px] flex-1 items-center justify-center rounded-xl border border-slate-100 bg-white px-6 text-sm font-bold text-slate-600 shadow-sm transition hover:border-blue-200 hover:shadow-md md:max-w-[140px]"
            >
              {name}
            </div>
          ))}
        </div>
      </section>

      <WhyChoose />
      <Testimonials />
      <MobileAppPromo />
      <RecentActivity />
    </div>
  );
}
