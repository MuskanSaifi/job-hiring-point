import Image from "next/image";
import Link from "next/link";

const LOGO_SRC = "/assets/4.png";

type LogoProps = {
  href?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

export function Logo({
  href = "/",
  className = "",
  imageClassName = "h-12 w-12 sm:h-14 sm:w-14",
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
        width={1080}
        height={1080}
        unoptimized
        priority={priority}
        className={`object-contain object-left ${imageClassName}`}
      />
    </Link>
  );
}
