export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-brand-50">
      <div className="flex flex-col items-center gap-3">
        <div
          className="size-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-light"
          aria-hidden
        />
        <p className="text-sm font-medium text-slate-500">Loading…</p>
      </div>
    </div>
  );
}
