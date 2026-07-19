"use client";

import { useAccount, useChainId } from "wagmi";

import { monadTestnet } from "@/lib/chain";
import { cn } from "@/lib/utils";

export function ChainBadge() {
  const chainId = useChainId();
  const { isConnected } = useAccount();
  const onMonad = chainId === monadTestnet.id;

  return (
    <div
      className={cn(
        "hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium sm:flex",
        !isConnected && "border-white/10 text-white/50",
        isConnected &&
          onMonad &&
          "border-accent/35 bg-accent/10 text-accent-soft",
        isConnected &&
          !onMonad &&
          "border-amber-500/40 bg-amber-500/10 text-amber-300",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          !isConnected && "bg-white/35",
          isConnected && onMonad && "bg-accent",
          isConnected && !onMonad && "bg-amber-400",
        )}
      />
      {isConnected ? (onMonad ? "Monad Testnet" : "Wrong network") : "Monad"}
    </div>
  );
}
