import Image from "next/image";
import Link from "next/link";

const LOGO_SRC = "/assets/logo.jpeg";

type LogoProps = {
  href?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

export function Logo({
  href = "/",
  className = "",
  imageClassName = "h-10 w-[110px] sm:h-11 sm:w-[120px]",
  priority = false,
}: LogoProps) {
  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 items-center ${className}`}
    >
      <Image
        src={LOGO_SRC}
        alt="Job Hiring Point"
        width={160}
        height={160}
        unoptimized
        priority={priority}
        className={`object-contain object-left ${imageClassName}`}
      />
    </Link>
  );
}
