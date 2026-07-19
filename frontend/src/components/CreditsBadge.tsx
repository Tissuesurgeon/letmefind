"use client";

import { useCredits } from "@/hooks/useCredits";
import { useAccount } from "wagmi";

export function CreditsBadge() {
  const { isConnected } = useAccount();
  const { credits, buyCredits, status, isLoading } = useCredits();

  if (!isConnected) return null;

  const buying = status === "pending";

  return (
    <div className="flex items-center gap-2">
      <span className="hidden font-mono text-[11px] lowercase tracking-wide text-muted sm:inline">
        {isLoading || credits === null ? "…" : `${credits} credits`}
      </span>
      {(credits === 0 || credits === null) && !isLoading && (
        <button
          type="button"
          onClick={() => void buyCredits()}
          disabled={buying}
          className="rounded border border-accent/40 bg-accent/10 px-2 py-1 font-mono text-[11px] lowercase tracking-wide text-accent-soft transition-colors hover:bg-accent/20 disabled:opacity-60"
        >
          {buying ? "exchanging…" : "→ buy 10 · 0.5 mon"}
        </button>
      )}
    </div>
  );
}
