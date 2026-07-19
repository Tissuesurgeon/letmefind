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
          ? "relative z-10 -mt-px border-white/10 bg-ink"
          : "border-white/10",
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-sm text-muted sm:flex-row sm:items-center sm:px-6">
        <p>
          LetMeFind — delegated hotel research, MON search credits, on-chain
          records.
        </p>
        <p className="font-mono text-xs tracking-wide text-white/35">
          Spark Hackathon
        </p>
      </div>
    </footer>
  );
}
