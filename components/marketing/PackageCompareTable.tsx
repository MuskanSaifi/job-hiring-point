import { Check, X } from "lucide-react";

export type CompareCell = boolean | string;

export type CompareRow = {
  label: string;
  values: CompareCell[];
};

function Cell({ value }: { value: CompareCell }) {
  if (typeof value === "string") {
    return (
      <span className="text-xs font-semibold text-slate-800 md:text-sm">{value}</span>
    );
  }
  if (value) {
    return (
      <span
        className="inline-flex size-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
        title="Included"
        aria-label="Included"
      >
        <Check className="size-4 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span
      className="inline-flex size-7 items-center justify-center rounded-full bg-red-50 text-red-400"
      title="Not included"
      aria-label="Not included"
    >
      <X className="size-4 stroke-[2.5]" />
    </span>
  );
}

export function PackageCompareTable({
  title = "Compare advantages",
  subtitle = "✓ Included · ✕ Not in this plan",
  columns,
  rows,
  accent = "brand",
}: {
  title?: string;
  subtitle?: string;
  columns: string[];
  rows: CompareRow[];
  accent?: "brand" | "emerald";
}) {
  const headAccent =
    accent === "emerald" ? "text-emerald-800 bg-emerald-50/60" : "text-brand bg-brand-50/50";

  return (
    <section className="mx-auto max-w-6xl px-4 pb-12 md:pb-16">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">{title}</h2>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="size-3 stroke-[2.5]" />
            </span>
            Advantage / included
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-red-50 text-red-400">
              <X className="size-3 stroke-[2.5]" />
            </span>
            Not in this plan
          </span>
        </p>
        {subtitle ? <p className="sr-only">{subtitle}</p> : null}
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-4 py-4 font-semibold text-slate-600 md:px-5">Feature</th>
              {columns.map((col) => (
                <th
                  key={col}
                  className={`px-3 py-4 text-center text-xs font-bold uppercase tracking-wide md:px-4 md:text-sm ${headAccent}`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.label}
                className={i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}
              >
                <td className="px-4 py-3.5 font-medium text-slate-700 md:px-5">{row.label}</td>
                {row.values.map((v, idx) => (
                  <td key={`${row.label}-${idx}`} className="px-3 py-3.5 text-center md:px-4">
                    <div className="flex justify-center">
                      <Cell value={v} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
