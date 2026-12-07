import React from "react";
import { getCafeIconPath } from "@/data/cafe-icons";

interface CafeIconProps {
  slug?: string;
  size?: number;
  className?: string;
  alt?: string;
}

export function CafeIcon({ slug, size = 20, className = "", alt = "" }: CafeIconProps) {
  const src = getCafeIconPath(slug);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === "" ? "true" : undefined}
      width={size}
      height={size}
      className={`inline-block shrink-0 select-none ${className}`}
    />
  );
}
