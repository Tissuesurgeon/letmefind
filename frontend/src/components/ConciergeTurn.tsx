"use client";

import Link from "next/link";
import { useEffect } from "react";

import { RecommendationCard } from "@/components/RecommendationCard";
import { cacheSearchResults } from "@/lib/hotel-insights-store";
import type { RankedHotel, SearchRequest } from "@/types";

type Props = {
  userText: string;
  assistantMessage: string;
  hotels: RankedHotel[];
  parsed?: SearchRequest | null;
  onAskAbout: (hotel: RankedHotel) => void;
  onSave: (hotel: RankedHotel) => void;
  saving?: boolean;
  autoSaveStatus?: "idle" | "pending" | "success" | "error";
};

export function ConciergeTurn({
  userText,
  assistantMessage,
  hotels,
  parsed,
  onAskAbout,
  onSave,
  saving,
  autoSaveStatus = "idle",
}: Props) {
  useEffect(() => {
    if (hotels.length === 0) return;
    cacheSearchResults({
      hotels,
      query: parsed ?? null,
      userText,
    });
  }, [hotels, parsed, userText]);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <div className="max-w-[min(36rem,92%)] border border-accent/25 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-ink-bright shadow-insetTop">
          {userText}
        </div>
      </div>

      <div className="flex gap-3">
        <div
          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center border border-accent/40 bg-ink-panel font-mono text-[10px] font-semibold lowercase tracking-wide text-accent-soft"
          aria-hidden
        >
          ai
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <div className="border border-line bg-ink-soft px-4 py-3 text-sm leading-relaxed text-ink-text/90 shadow-insetTop sm:px-5 sm:py-4 sm:text-base">
            {assistantMessage}
          </div>

          {parsed && (
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[11px] lowercase tracking-wide text-muted">
              <span className="text-accent-soft">▸ understood</span>
              <span className="text-white/80">{parsed.destination}</span>
              {parsed.budget != null && (
                <span className="font-mono text-accent-soft">
                  ≤ ${parsed.budget}
                </span>
              )}
              {parsed.amenities?.length > 0 && (
                <span>{parsed.amenities.join(" · ")}</span>
              )}
            </div>
          )}

          {autoSaveStatus !== "idle" && (
            <p className="text-sm text-muted">
              {autoSaveStatus === "pending" &&
                "Saving top recommendation on Monad… Confirm in your wallet if prompted."}
              {autoSaveStatus === "success" && (
                <>
                  Top pick saved on-chain. See{" "}
                  <Link
                    href="/history"
                    className="text-accent-soft underline-offset-2 hover:underline"
                  >
                    History
                  </Link>
                  .
                </>
              )}
              {autoSaveStatus === "error" &&
                "Auto-save failed — you can still save any stay below."}
            </p>
          )}

          {hotels.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {hotels.map((hotel) => (
                <RecommendationCard
                  key={hotel.id}
                  hotel={hotel}
                  onAsk={() => onAskAbout(hotel)}
                  onSave={() => onSave(hotel)}
                  saving={saving}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">
              Nothing exact came up — try a broader destination or fewer
              constraints.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
