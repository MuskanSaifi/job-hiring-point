import Image from "next/image";
import Link from "next/link";
import { Smartphone } from "lucide-react";

export function MobileAppPromo() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-brand to-brand-light px-6 py-10 md:px-12 md:py-14">
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:justify-between">
          <div className="relative hidden shrink-0 md:block">
            <div className="relative h-[280px] w-[140px] overflow-hidden rounded-[2rem] border-4 border-white/20 bg-slate-900 shadow-2xl">
              <div className="flex h-full flex-col bg-white p-2">
                <div className="h-6 rounded bg-brand-100" />
                <div className="mt-2 space-y-2 p-1">
                  <div className="h-8 rounded-lg bg-slate-100" />
                  <div className="h-8 rounded-lg bg-slate-100" />
                  <div className="h-8 rounded-lg bg-brand-50" />
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-lg text-center text-white lg:text-left">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <Smartphone className="size-3.5" />
              Mobile app coming soon
            </div>
            <h3 className="text-2xl font-bold md:text-3xl">
              Get Job Updates Instantly!
            </h3>
            <p className="mt-3 text-sm text-brand-100 md:text-base">
              Download the Job Hiring Point app for alerts on new jobs, application
              status, and interview reminders.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <span className="cursor-not-allowed rounded-xl bg-black/30 px-5 py-2.5 text-xs font-semibold text-white/90">
                App Store
              </span>
              <span className="cursor-not-allowed rounded-xl bg-black/30 px-5 py-2.5 text-xs font-semibold text-white/90">
                Google Play
              </span>
              <Link
                href="/register"
                className="rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-brand hover:bg-brand-50"
              >
                Get started on web
              </Link>
            </div>
          </div>

          <div className="relative hidden h-48 w-48 shrink-0 lg:block">
            <Image
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=80"
              alt="Professional using phone"
              fill
              className="rounded-2xl object-cover"
              sizes="192px"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
