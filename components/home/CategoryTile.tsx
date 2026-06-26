"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Briefcase } from "lucide-react";

type CategoryTileProps = {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  image: string;
  jobCount: number;
};

export function CategoryTile({
  name,
  slug,
  icon,
  image,
  jobCount,
}: CategoryTileProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = !!image && !imgError;

  return (
    <Link
      href={`/jobs?category=${encodeURIComponent(slug)}`}
      className="group relative flex min-h-[150px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg"
    >
      {showImage ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, 200px"
            className="object-cover opacity-0 transition duration-300 group-hover:opacity-100"
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0 bg-slate-900/50 opacity-0 transition duration-300 group-hover:opacity-100" />
        </div>
      ) : null}

      <div className="relative z-10 flex flex-col items-center gap-2">
        <div
          className={`flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-light transition group-hover:ring-2 group-hover:ring-brand-light/30 ${showImage ? "group-hover:bg-white/95" : "group-hover:bg-brand-100"}`}
        >
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={icon} alt="" className="size-9 object-contain" />
          ) : (
            <Briefcase className="size-7" />
          )}
        </div>
        <p
          className={`font-bold text-slate-900 ${showImage ? "group-hover:text-white" : "group-hover:text-brand"}`}
        >
          {name}
        </p>
        <p
          className={`text-xs text-slate-500 ${showImage ? "group-hover:text-white/90" : "group-hover:text-brand-light"}`}
        >
          {jobCount.toLocaleString()} Jobs
        </p>
      </div>
    </Link>
  );
}
