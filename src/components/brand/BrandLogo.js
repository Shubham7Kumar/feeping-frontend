
import Image from "next/image";
import Link from "next/link";

const logoAssets = {
  icon: {
    src: "/logo_ping.png",
    width: 468,
    height: 525,
    alt: "FeePing icon",
  },
  complete: {
    src: "/complete_logo_cropped.png",
    width: 863,
    height: 211,
    alt: "FeePing",
  },
};

const sizeClasses = {
  sm: "h-8",
  md: "h-10",
  lg: "h-12",
  xl: "h-14",
  xxl: "h-16",
};

export default function BrandLogo({
  variant = "complete",
  size = "md",
  href = "/",
  priority = false,
  className = "",
}) {
  const logo = logoAssets[variant] || logoAssets.complete;
  const imageSize = sizeClasses[size] || sizeClasses.md;

  const image = (
    <Image
      src={logo.src}
      alt={logo.alt}
      width={logo.width}
      height={logo.height}
      priority={priority}
      className={`block ${imageSize} w-auto max-w-full shrink-0 object-contain`}
    />
  );

  if (!href) {
    return (
      <span className={`inline-flex items-center ${className}`}>
        {image}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label="FeePing"
      className={`inline-flex shrink-0 items-center ${className}`}
    >
      {image}
    </Link>
  );
}
