"use client";

import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function Footer() {
  const pathname = usePathname();
  const onLanding = pathname === "/";

  return (
    <footer
      className={cn(
        "border-t py-7",
        onLanding
          ? "relative z-10 -mt-px border-line bg-ink"
          : "border-line",
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 font-mono text-xs text-muted sm:flex-row sm:items-center sm:px-6">
        <p className="lowercase tracking-[0.08em]">
          letmefind · hotel research agent · mon credits · monad
        </p>
        <p className="tracking-wide text-white/30">
          spark hackathon <span className="text-accent/80">▊</span>
        </p>
      </div>
    </footer>
  );
}
