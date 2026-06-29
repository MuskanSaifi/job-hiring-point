import { Suspense } from "react";
import { unstable_noStore as noStore } from "next/cache";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  noStore();
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-brand-50/40 text-sm text-slate-500">
          Loading…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
