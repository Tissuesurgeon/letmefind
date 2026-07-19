"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useAccount } from "wagmi";

import { HistoryTimeline } from "@/components/HistoryTimeline";
import { PageShell } from "@/components/PageShell";
import { WalletGate } from "@/components/WalletGate";
import { useCredits } from "@/hooks/useCredits";
import { fetchHistory } from "@/lib/api";

export default function HistoryPage() {
  const { address, isConnected } = useAccount();
  const { credits, buyCredits, status: creditStatus, isLoading: creditsLoading } =
    useCredits();

  const history = useQuery({
    queryKey: ["history", address],
    queryFn: () => fetchHistory(address!),
    enabled: Boolean(address),
    refetchInterval: 15_000,
  });

  return (
    <PageShell
      title="history"
      description="Verifiable research you own — remaining search credits and saved AI research records on Monad Testnet."
      actions={
        isConnected ? (
          <Link
            href="/search"
            className="btn-secondary h-10 px-4 font-mono text-xs lowercase"
          >
            → concierge
          </Link>
        ) : undefined
      }
    >
      {!isConnected && (
        <WalletGate
          title="Connect to view on-chain history"
          body="Your wallet owns the credit balance and saved research. No account signup — connect and we read the registry."
        />
      )}

      {isConnected && (
        <div className="mb-10 max-w-xl border border-white/10 bg-ink-soft p-5">
          <p className="label-tech">▸ activity</p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <div>
              <p className="font-mono text-2xl text-white">
                {creditsLoading || credits === null ? "…" : credits}
              </p>
              <p className="font-mono text-[11px] lowercase tracking-wide text-muted">
                credits left
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl text-white">
                {history.data ? history.data.searches.length : "…"}
              </p>
              <p className="font-mono text-[11px] lowercase tracking-wide text-muted">
                saved researches
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Exchange 0.5 MON for 10 credits. Each Find burns 1 credit on-chain
            before research runs. Saved searches are immutable receipts of the
            agent’s work.
          </p>
          {(credits === 0 || credits === null) && !creditsLoading && (
            <button
              type="button"
              onClick={() => void buyCredits()}
              disabled={creditStatus === "pending"}
              className="btn-primary mt-4 h-10 px-4 text-sm"
            >
              {creditStatus === "pending"
                ? "exchanging…"
                : "→ buy 10 · 0.5 mon"}
            </button>
          )}
        </div>
      )}

      {isConnected && history.isLoading && (
        <div className="space-y-6" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border-l border-white/10 pl-6">
              <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
              <div className="mt-2 h-4 w-64 animate-pulse rounded bg-white/[0.06]" />
              <div className="mt-3 h-3 w-48 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ))}
          <p className="text-sm text-muted">Loading on-chain history…</p>
        </div>
      )}

      {isConnected && history.isError && (
        <div
          role="alert"
          className="max-w-xl rounded border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          <p className="font-mono text-xs lowercase tracking-wide text-rose-100">
            ▸ couldn’t load history
          </p>
          <p className="mt-1 leading-relaxed">
            {(history.error as Error).message}
          </p>
          <p className="mt-2 text-rose-200/80">
            Confirm the registry address is set and you’re on Monad Testnet.
          </p>
        </div>
      )}

      {isConnected && history.data && (
        <>
          <h2 className="label-tech mb-4">▸ saved searches</h2>
          <HistoryTimeline records={history.data.searches} />
        </>
      )}
    </PageShell>
  );
}
