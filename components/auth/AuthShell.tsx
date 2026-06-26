import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

type AuthShellProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gradient-to-br from-brand-50 via-white to-sky-50 px-4 py-10 md:py-14">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo imageClassName="h-11 w-auto sm:h-12" />
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_40px_-12px_rgba(0,59,73,0.15)] md:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            {subtitle ? (
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{subtitle}</p>
            ) : null}
          </div>
          {children}
        </div>

        {footer ? (
          <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
        ) : null}

        <p className="mt-4 text-center text-xs text-slate-400">
          <Link href="/" className="hover:text-brand-light hover:underline">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
