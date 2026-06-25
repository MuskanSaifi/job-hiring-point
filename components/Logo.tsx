import Image from "next/image";
import Link from "next/link";

const LOGO = {
  default: {
    src: "/assets/logo-header.png",
    width: 682,
    height: 528,
  },
  light: {
    src: "/assets/logo-header-light.png",
    width: 682,
    height: 528,
  },
} as const;

type LogoProps = {
  href?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  variant?: keyof typeof LOGO;
};

export function Logo({
  href = "/",
  className = "",
  imageClassName = "h-12 w-auto sm:h-14",
  priority = false,
  variant = "default",
}: LogoProps) {
  const logo = LOGO[variant];

  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 items-center p-0 leading-none ${className}`}
    >
      <Image
        src={logo.src}
        alt="Job Hiring Point"
        width={logo.width}
        height={logo.height}
        unoptimized
        priority={priority}
        className={`block h-auto max-h-full w-auto object-contain object-left ${imageClassName}`}
      />
    </Link>
  );
}
