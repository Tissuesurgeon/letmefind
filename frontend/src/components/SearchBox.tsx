"use client";

import { FormEvent, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type Props = {
  onSubmit: (text: string) => void;
  loading?: boolean;
  initial?: string;
  large?: boolean;
  hero?: boolean;
  /** When false, search cannot be submitted. */
  walletConnected?: boolean;
};

const PLACEHOLDER =
  "Find me a hotel in Dubai under $600 with breakfast, pool and fast WiFi.";

export function SearchBox({
  onSubmit,
  loading,
  initial = "",
  large = false,
  hero = false,
  walletConnected = false,
}: Props) {
  const [text, setText] = useState(initial);
  const locked = !walletConnected;

  useEffect(() => {
    setText(initial);
  }, [initial]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (locked) return;
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    onSubmit(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div
        className={cn(
          "terminal-frame",
          hero ? "bg-black/75 backdrop-blur-sm" : "bg-ink-soft",
          locked && "opacity-80",
        )}
      >
        <div className="terminal-chrome">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-accent/70" />
          </span>
          <span className="font-mono text-[11px] lowercase tracking-[0.14em] text-white/40">
            ~/ask
          </span>
          <span className="ml-auto hidden font-mono text-[10px] lowercase tracking-wide text-white/25 sm:inline">
            {locked ? "wallet locked" : loading ? "researching" : "ready"}
          </span>
        </div>

        <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-end sm:gap-4 sm:p-4">
          <label className="flex-1">
            <span className="sr-only">Hotel search request</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={large ? 3 : 2}
              placeholder={PLACEHOLDER}
              disabled={locked || loading}
              className={cn(
                "field border-line/80 bg-black/45",
                hero && "placeholder:text-white/28",
                locked && "cursor-not-allowed opacity-80",
              )}
            />
          </label>
          <button
            type="submit"
            disabled={locked || loading || !text.trim()}
            className="btn-primary h-12 shrink-0 px-7"
          >
            {loading ? "researching…" : "→ ask"}
          </button>
        </div>
      </div>
      {locked ? (
        <p
          className={cn(
            "mt-3 font-mono text-xs tracking-wide",
            hero ? "text-white/45" : "text-amber-200/80",
          )}
        >
          // connect wallet to ask the concierge
          <span className="cursor-blink" aria-hidden />
        </p>
      ) : (
        hero && (
          <p className="mt-3 font-mono text-xs tracking-wide text-white/30">
            e.g. dubai · under $600 · breakfast · pool · wifi
          </p>
        )
      )}
    </form>
  );
}
