import Image from "next/image";
import { Star } from "lucide-react";

const REVIEWS = [
  {
    name: "Priya Sharma",
    role: "UI/UX Designer at Google",
    quote:
      "Job Hiring Point helped me land my dream role in just 3 weeks. The job matching is incredibly accurate.",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  },
  {
    name: "Rahul Verma",
    role: "Software Engineer at Microsoft",
    quote:
      "Easy apply and verified companies made my job search stress-free. Highly recommend to every developer.",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
  {
    name: "Ananya Patel",
    role: "Marketing Lead at Amazon",
    quote:
      "As a recruiter I posted jobs and got quality applicants fast. The recruiter dashboard is very clear.",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
  },
];

export function Testimonials() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">
          What Our Users Say
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-sm text-slate-500">
          Thousands of job seekers and recruiters trust Job Hiring Point every day.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <div
              key={r.name}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                &ldquo;{r.quote}&rdquo;
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="relative size-10 overflow-hidden rounded-full">
                  <Image
                    src={r.avatar}
                    alt={r.name}
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500">{r.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
