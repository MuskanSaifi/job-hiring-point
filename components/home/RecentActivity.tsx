import { Briefcase, Building2, UserCheck } from "lucide-react";

const ACTIVITIES = [
  {
    icon: UserCheck,
    color: "bg-green-50 text-green-600",
    text: (
      <>
        <strong className="text-slate-900">Rahul</strong> applied for{" "}
        <span className="text-blue-600">UI/UX Designer</span>
      </>
    ),
    time: "2 min ago",
  },
  {
    icon: Building2,
    color: "bg-blue-50 text-blue-600",
    text: (
      <>
        <strong className="text-slate-900">Amazon</strong> posted 5 new jobs
      </>
    ),
    time: "15 min ago",
  },
  {
    icon: Briefcase,
    color: "bg-violet-50 text-violet-600",
    text: (
      <>
        <strong className="text-slate-900">Priya</strong> was shortlisted for{" "}
        <span className="text-blue-600">Software Engineer</span>
      </>
    ),
    time: "1 hr ago",
  },
  {
    icon: Building2,
    color: "bg-amber-50 text-amber-600",
    text: (
      <>
        <strong className="text-slate-900">Microsoft</strong> posted 3 new jobs
      </>
    ),
    time: "2 hrs ago",
  },
];

export function RecentActivity() {
  return (
    <section className="border-t border-slate-100 bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-2xl font-bold text-slate-900">Recent Activity</h2>
        <p className="mt-1 text-sm text-slate-500">
          Live updates from job seekers and recruiters on the platform.
        </p>
        <ul className="mt-8 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/50">
          {ACTIVITIES.map((a, i) => (
            <li
              key={i}
              className="flex flex-col gap-2 px-4 py-4 transition hover:bg-white sm:flex-row sm:items-center sm:gap-4 sm:px-5"
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${a.color}`}
              >
                <a.icon className="size-5" />
              </div>
              <p className="flex-1 text-sm text-slate-600">{a.text}</p>
              <span className="shrink-0 text-xs text-slate-400 sm:text-right">{a.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
