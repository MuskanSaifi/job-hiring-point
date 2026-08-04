"use client";

export function AuthStepBar({
  steps,
  activeIndex,
}: {
  steps: string[];
  activeIndex: number;
}) {
  return (
    <ol className="mb-4 flex w-full items-start gap-1">
      {steps.map((label, i) => {
        const done = i < activeIndex;
        const active = i === activeIndex;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center">
            <span
              className={`flex size-7 items-center justify-center rounded-full text-xs font-extrabold ${
                active
                  ? "bg-brand-light text-white"
                  : done
                    ? "bg-brand-50 text-brand border border-brand-light"
                    : "bg-slate-100 text-slate-400 border border-slate-200"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span
              className={`mt-1.5 text-center text-[10px] font-semibold ${
                active ? "text-brand" : "text-slate-400"
              }`}
            >
              {label}
            </span>
            {i < steps.length - 1 ? (
              <span
                className={`absolute left-[55%] top-3.5 h-0.5 w-[90%] ${
                  done ? "bg-brand-light" : "bg-slate-200"
                }`}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function RoleContextBanner({ title, body }: { title: string; body: string }) {
  return (
    <div className="mb-4 rounded-xl border border-brand-100 bg-brand-50/80 px-3.5 py-3">
      <p className="text-sm font-extrabold text-brand">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{body}</p>
    </div>
  );
}
