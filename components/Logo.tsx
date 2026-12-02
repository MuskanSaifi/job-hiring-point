import Image from "next/image";
import Link from "next/link";

const LOGO = {
  default: {
    src: "/assets/logo.png",
    width: 520,
    height: 105,
  },
  light: {
    src: "/assets/footerlogo.png",
    width: 520,
    height: 187,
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
  imageClassName = "h-11 w-auto sm:h-12",
  priority = false,
  variant = "default",
}: LogoProps) {
  const logo = LOGO[variant];

  return (
    <Link
      href={href}
      className={`inline-flex max-w-full shrink-0 items-center leading-none ${className}`}
    >
      <Image
        src={logo.src}
        alt="Job Hiring Point"
        width={logo.width}
        height={logo.height}
        unoptimized
        priority={priority}
        loading={priority ? undefined : "lazy"}
        className={`block max-w-full object-contain object-left ${imageClassName}`}
      />
    </Link>
  );
}
