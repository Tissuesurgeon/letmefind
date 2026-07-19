"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  className?: string;
};

export function HotelGallery({ src, alt, className = "" }: Props) {
  const [failed, setFailed] = useState(false);
  const show = Boolean(src) && !failed;

  if (!show) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-ink-panel text-muted",
          className,
        )}
      >
        <span className="text-sm">Photo unavailable</span>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-ink-panel", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, 640px"
        unoptimized
        onError={() => setFailed(true)}
      />
    </div>
  );
}
