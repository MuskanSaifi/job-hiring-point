import Link from "next/link";
import type { ReactNode } from "react";

export function LegalDocument({ children }: { children: ReactNode }) {
  return (
    <div className="w-full space-y-8 text-[15px] leading-7 text-slate-700 sm:text-base">
      {children}
    </div>
  );
}

export function LegalIntro({ children }: { children: ReactNode }) {
  return <div className="space-y-4 border-b border-slate-200 pb-8">{children}</div>;
}

export function LegalNotice({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-4 border-brand-light pl-4 text-sm font-semibold leading-relaxed text-slate-800 sm:text-base">
      {children}
    </p>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="border-l-4 border-brand-light pl-3 text-lg font-bold text-slate-900 sm:text-xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function LegalSubheading({ children }: { children: ReactNode }) {
  return <p className="font-semibold text-slate-900">{children}</p>;
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span
            className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-light"
            aria-hidden
          />
          <span className="flex-1">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function LegalClause({
  number,
  children,
}: {
  number: string;
  children: ReactNode;
}) {
  return (
    <p>
      <span className="font-semibold text-slate-900">{number}</span> {children}
    </p>
  );
}

export function LegalLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
}) {
  const className =
    "font-medium text-brand-light underline decoration-brand-light/30 underline-offset-2 hover:text-brand";

  if (external && !href.startsWith("mailto:")) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }

  if (href.startsWith("mailto:") || href.startsWith("http")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function LegalContact({
  email,
  address,
}: {
  email: string;
  address: string;
}) {
  return (
    <div className="space-y-3 text-sm sm:text-base">
      <p>
        <span className="font-semibold text-slate-900">Email: </span>
        <a
          href={`mailto:${email}`}
          className="text-brand-light underline underline-offset-2 hover:text-brand"
        >
          {email}
        </a>
      </p>
      <p>
        <span className="font-semibold text-slate-900">Address: </span>
        <span className="text-slate-700">{address}</span>
      </p>
    </div>
  );
}
