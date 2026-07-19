"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChainBadge } from "@/components/ChainBadge";
import { CreditsBadge } from "@/components/CreditsBadge";
import { WalletButton } from "@/components/WalletButton";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Concierge" },
  { href: "/history", label: "History" },
];

export function Navbar() {
  const pathname = usePathname();
  const onLanding = pathname === "/";

  return (
    <header
      className={cn(
        "z-50 w-full",
        onLanding
          ? "absolute inset-x-0 top-0 border-b border-transparent bg-transparent"
          : "sticky top-0 border-b border-white/10 bg-ink/95",
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <Image src="/logo.svg" alt="" width={30} height={30} priority />
          <span
            className={cn(
              "text-base font-semibold tracking-tight",
              onLanding ? "text-white/90" : "text-white",
            )}
          >
            LetMeFind
          </span>
        </Link>

        <nav className="flex items-center gap-0.5" aria-label="Primary">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-2.5 py-1.5 text-sm tracking-tight transition-colors sm:px-3",
                  active
                    ? onLanding
                      ? "text-white underline decoration-accent/70 decoration-1 underline-offset-8"
                      : "text-white underline decoration-accent/60 decoration-1 underline-offset-8"
                    : onLanding
                      ? "text-white/60 hover:text-white"
                      : "text-muted hover:text-white",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {!onLanding && <CreditsBadge />}
          <ChainBadge />
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
