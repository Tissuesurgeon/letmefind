"use client";

import { waitForTransactionReceipt } from "@wagmi/core";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAccount } from "wagmi";

import { ConciergeTurn } from "@/components/ConciergeTurn";
import { PageShell } from "@/components/PageShell";
import { SearchBox } from "@/components/SearchBox";
import { SearchProgress, type Stage } from "@/components/SearchProgress";
import { TxStatusToast } from "@/components/TxStatusToast";
import { WalletGate } from "@/components/WalletGate";
import { useCredits } from "@/hooks/useCredits";
import { useSaveResearch } from "@/hooks/useSaveResearch";
import { searchHotels } from "@/lib/api";
import { config } from "@/lib/wagmi";
import type { RankedHotel } from "@/types";

const REFINE_CHIPS = ["cheaper", "near the beach", "with breakfast", "higher rated"];

function SearchInner() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") || "";
  const { address, isConnected } = useAccount();
  const [stage, setStage] = useState<Stage>("planning");
  const [spendTxHash, setSpendTxHash] = useState<string | null>(null);
  const [gateError, setGateError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [spending, setSpending] = useState(false);
  const autoSavedFor = useRef<string | null>(null);
  const { save, reset, status, hash, error } = useSaveResearch();
  const {
    credits,
    buyCredits,
    spendCredit,
    refetch: refetchCredits,
    status: creditStatus,
    hash: creditHash,
    error: creditError,
    reset: resetCredits,
  } = useCredits();

  const canSearch = Boolean(
    isConnected && address && q.trim().length > 2 && spendTxHash,
  );

  const query = useQuery({
    queryKey: ["search", q, spendTxHash],
    queryFn: () => searchHotels(q, address!, spendTxHash!),
    enabled: canSearch,
    // No retry: failed searches refund the spend; retrying the same tx is settled.
    retry: false,
  });

  useEffect(() => {
    if (!canSearch) return;
    if (query.isFetching) {
      setStage("planning");
      const t1 = window.setTimeout(() => setStage("searching"), 500);
      const t2 = window.setTimeout(() => setStage("ranking"), 1200);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    if (query.isError) {
      setStage("error");
      setSearchError(
        (query.error as Error).message ||
          "Search failed. Your credit should be refunded.",
      );
      // Backend refunds the credit on failure — clear spend so the next Ask burns a new one.
      setSpendTxHash(null);
      void refetchCredits();
    } else if (query.isSuccess) {
      setStage("done");
      setSearchError("");
      void refetchCredits();
    }
  }, [
    canSearch,
    query.isFetching,
    query.isError,
    query.isSuccess,
    refetchCredits,
  ]);

  // Persist top recommendation on-chain as soon as research completes (once per spend tx).
  useEffect(() => {
    if (!query.isSuccess || !query.data || !spendTxHash) return;
    const topMatch = query.data.recommendations?.[0];
    if (!topMatch) return;
    const guardKey = `letmefind:autosave:${spendTxHash}`;
    if (autoSavedFor.current === spendTxHash) return;
    try {
      if (sessionStorage.getItem(guardKey)) {
        autoSavedFor.current = spendTxHash;
        return;
      }
      sessionStorage.setItem(guardKey, "1");
    } catch {
      /* private mode — fall through with ref only */
    }
    autoSavedFor.current = spendTxHash;
    void save(query.data.query, topMatch);
  }, [query.isSuccess, query.data, spendTxHash, save]);

  const startFind = useCallback(
    async (text: string) => {
      if (!isConnected || !address) return;
      setGateError("");
      setSearchError("");
      resetCredits();

      if (credits !== null && credits < 1) {
        setGateError(
          "You need search credits. Exchange 0.5 MON for 10 credits, then ask again.",
        );
        return;
      }

      setSpending(true);
      try {
        const txHash = await spendCredit();
        if (!txHash) {
          setGateError("Could not spend a credit. Buy a pack or try again.");
          return;
        }
        await waitForTransactionReceipt(config, { hash: txHash });
        autoSavedFor.current = null;
        setSpendTxHash(txHash);
        router.push(`/search?q=${encodeURIComponent(text)}`);
      } catch (err) {
        setGateError(
          err instanceof Error ? err.message : "Credit spend failed",
        );
      } finally {
        setSpending(false);
      }
    },
    [address, credits, isConnected, resetCredits, router, spendCredit],
  );

  const hotels = useMemo(
    () => query.data?.recommendations ?? [],
    [query.data],
  );

  const assistantMessage = useMemo(() => {
    if (query.data?.assistantMessage?.trim()) {
      return query.data.assistantMessage.trim();
    }
    if (hotels.length === 0) return "";
    const dest = query.data?.query?.destination || "your request";
    return `I researched stays for ${dest}. Here are ${hotels.length} recommendations — each card shows match score and why I’d pick it.`;
  }, [query.data, hotels.length]);

  const busy = spending || query.isFetching;

  const askAbout = useCallback(
    (hotel: RankedHotel) => {
      void startFind(`Tell me more about ${hotel.name}`);
    },
    [startFind],
  );

  const refineWith = useCallback(
    (chip: string) => {
      const base = q.trim() || "Find a hotel";
      void startFind(`${base}, ${chip}`);
    },
    [q, startFind],
  );

  return (
    <PageShell
      title="concierge"
      description="Ask in plain English. Your AI concierge researches live listings, explains the match, and saves the top pick on-chain. 1 credit per Find."
    >
      {!isConnected && (
        <div className="mb-10">
          <WalletGate
            title="Connect your wallet to talk to the concierge"
            body="Connect a Monad Testnet wallet to exchange MON for search credits, run research, and save recommendations on-chain."
          />
        </div>
      )}

      {isConnected && (
        <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
          <span className="font-mono text-white/90">
            {credits === null ? "…" : `${credits} credits`}
          </span>
          {(credits === 0 || credits === null) && (
            <button
              type="button"
              onClick={() => void buyCredits()}
              disabled={creditStatus === "pending"}
              className="btn-secondary h-9 px-3 font-mono text-xs lowercase"
            >
              {creditStatus === "pending"
                ? "exchanging…"
                : "→ buy 10 · 0.5 mon"}
            </button>
          )}
          <span className="font-mono text-[11px] lowercase tracking-wide text-muted">
            1 credit / find
          </span>
        </div>
      )}

      <SearchBox
        initial={q}
        loading={busy}
        walletConnected={isConnected}
        onSubmit={(text) => {
          void startFind(text);
        }}
      />

      {isConnected && (
        <div className="mt-3 flex flex-wrap gap-2">
          {REFINE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={busy || !isConnected}
              onClick={() => refineWith(chip)}
              className="border border-white/10 bg-ink-soft px-3 py-1.5 font-mono text-[11px] lowercase tracking-wide text-white/75 transition-colors hover:border-white/25 hover:text-white disabled:opacity-40"
            >
              + {chip}
            </button>
          ))}
        </div>
      )}

      {(gateError || creditError) && (
        <div
          role="alert"
          className="mt-4 max-w-xl rounded border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100"
        >
          {gateError || creditError}
          {credits === 0 && (
            <button
              type="button"
              className="mt-3 block font-mono text-xs text-accent-soft underline-offset-2 hover:underline"
              onClick={() => void buyCredits()}
            >
              → exchange 0.5 mon for 10 credits
            </button>
          )}
        </div>
      )}

      {searchError && (
        <div
          role="alert"
          className="mt-4 max-w-2xl rounded border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          <p className="font-mono text-xs lowercase tracking-wide text-rose-100">
            ▸ search failed
          </p>
          <p className="mt-1 leading-relaxed">{searchError}</p>
          <p className="mt-2 text-rose-100/80">
            Failed research does not keep your credit — ask again when ready.
          </p>
        </div>
      )}

      {isConnected && q && !spendTxHash && !spending && !searchError && (
        <p className="mt-6 text-sm text-muted">
          Press Ask to burn 1 credit on-chain and let the concierge research this
          request. If research fails, that credit is refunded automatically.
        </p>
      )}

      {isConnected && !q && (
        <div className="mt-10 max-w-xl">
          <p className="label-tech mb-2">▸ start a conversation</p>
          <p className="text-sm leading-relaxed text-muted">
            Example: a hotel in Bali for 5 nights under $450 near the beach with
            breakfast. The concierge replies with a short take, then equal
            recommendation cards — not a filterable browse page.
          </p>
        </div>
      )}

      {isConnected && q && spendTxHash && (
        <div className="mt-12 grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-12">
          <SearchProgress
            stage={stage}
            errorMessage={
              query.isError ? (query.error as Error).message : undefined
            }
          />

          <div className="min-w-0 space-y-6">
            {(spending || query.isFetching) && (
              <div className="space-y-4" aria-live="polite" aria-busy="true">
                <div className="flex justify-end">
                  <div className="h-12 w-2/3 max-w-md animate-pulse border border-white/10 bg-white/5" />
                </div>
                <div className="flex gap-3">
                  <div className="h-8 w-8 shrink-0 animate-pulse bg-white/10" />
                  <div className="h-20 flex-1 animate-pulse border border-white/10 bg-white/5" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="overflow-hidden border border-white/10 bg-ink-soft"
                    >
                      <div className="h-44 animate-pulse bg-white/[0.04]" />
                      <div className="space-y-3 p-4">
                        <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
                        <div className="h-16 w-full animate-pulse rounded bg-white/[0.04]" />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted">
                  {spending
                    ? "Confirming credit spend on Monad…"
                    : "Concierge is researching stays…"}
                </p>
              </div>
            )}

            {stage === "done" && query.data && (
              <ConciergeTurn
                userText={q}
                assistantMessage={assistantMessage}
                hotels={hotels}
                parsed={query.data.query}
                onAskAbout={askAbout}
                onSave={(hotel) => save(query.data!.query, hotel)}
                saving={status === "pending"}
                autoSaveStatus={
                  status === "idle" ? "idle" : status
                }
              />
            )}
          </div>
        </div>
      )}

      <TxStatusToast
        status={status === "idle" ? creditStatus : status}
        hash={status === "idle" ? creditHash : hash}
        error={status === "idle" ? creditError : error}
        onClose={() => {
          reset();
          resetCredits();
        }}
      />
    </PageShell>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <PageShell title="concierge" description="Loading…">
          <p className="font-mono text-sm text-muted">loading…</p>
        </PageShell>
      }
    >
      <SearchInner />
    </Suspense>
  );
}
