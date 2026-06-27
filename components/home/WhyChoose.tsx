import { BadgeCheck, FileText, Sparkles, Zap } from "lucide-react";

const ITEMS = [
  {
    icon: BadgeCheck,
    title: "Verified Companies",
    desc: "Every recruiter is reviewed so you apply with confidence.",
  },
  {
    icon: Sparkles,
    title: "AI Job Matching",
    desc: "Smart recommendations based on your skills and experience.",
  },
  {
    icon: Zap,
    title: "Easy Apply",
    desc: "One-click applications with your saved resume and profile.",
  },
  {
    icon: FileText,
    title: "Resume Builder",
    desc: "Upload once on Cloudinary and reuse across all applications.",
  },
];

export function WhyChoose() {
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">
          Why Choose Job Hiring Point?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500 md:text-base">
          Everything you need to find the right role or hire the right talent.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg"
            >
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-light">
                <item.icon className="size-7" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
