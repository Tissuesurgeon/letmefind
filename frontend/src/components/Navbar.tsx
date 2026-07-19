"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChainBadge } from "@/components/ChainBadge";
import { CreditsBadge } from "@/components/CreditsBadge";
import { WalletButton } from "@/components/WalletButton";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "home" },
  { href: "/search", label: "concierge" },
  { href: "/history", label: "history" },
];

export function Navbar() {
  const pathname = usePathname();
  const onLanding = pathname === "/";

  return (
    <header
      className={cn(
        "z-50 w-full",
        onLanding
          ? "absolute inset-x-0 top-0 border-b border-transparent bg-gradient-to-b from-ink/70 to-transparent"
          : "sticky top-0 border-b border-line bg-ink/90 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <Image src="/logo.svg" alt="" width={28} height={28} priority />
          <span
            className={cn(
              "font-mono text-sm font-semibold lowercase tracking-tight",
              onLanding ? "text-ink-bright/90" : "text-ink-bright",
            )}
          >
            letmefind
          </span>
        </Link>

        <nav
          className="flex items-center gap-0.5 font-mono text-xs"
          aria-label="Primary"
        >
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
                  "rounded px-2 py-1.5 lowercase tracking-wide transition-colors sm:px-2.5",
                  active
                    ? "bg-accent/10 text-accent-soft"
                    : onLanding
                      ? "text-white/45 hover:text-ink-bright"
                      : "text-muted hover:text-ink-bright",
                )}
              >
                [{link.label}]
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
