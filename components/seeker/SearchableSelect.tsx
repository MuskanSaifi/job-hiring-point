"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { dashboardInput } from "@/components/dashboard/DashboardUI";

type Props = {
  label: string;
  placeholder?: string;
  value: string;
  options: string[];
  disabled?: boolean;
  onChange: (value: string) => void;
  allowCustom?: boolean;
};

export function SearchableSelect({
  label,
  placeholder = "Search…",
  value,
  options,
  disabled,
  onChange,
  allowCustom,
}: Props) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function pick(opt: string) {
    onChange(opt);
    setQuery("");
    setOpen(false);
  }

  return (
    <div ref={wrapRef} className="relative block text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`${dashboardInput} mt-1 flex w-full items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <span className={value ? "text-slate-900" : "text-slate-400"}>
          {value || placeholder}
        </span>
        <ChevronDown className={`size-4 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <Search className="size-4 text-slate-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to search…"
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>
          <ul id={listId} className="max-h-52 overflow-y-auto py-1" role="listbox">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-slate-500">No matches</li>
            ) : (
              filtered.map((opt) => (
                <li key={opt}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={value === opt}
                    onClick={() => pick(opt)}
                    className={`w-full px-3 py-2 text-left text-sm transition hover:bg-brand-50 ${
                      value === opt ? "bg-brand-50 font-semibold text-brand" : "text-slate-700"
                    }`}
                  >
                    {opt}
                  </button>
                </li>
              ))
            )}
          </ul>
          {allowCustom && query.trim() && !filtered.some((o) => o.toLowerCase() === query.trim().toLowerCase()) ? (
            <button
              type="button"
              onClick={() => pick(query.trim())}
              className="w-full border-t border-slate-100 px-3 py-2 text-left text-xs font-semibold text-brand-light hover:bg-brand-50"
            >
              Use “{query.trim()}”
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
