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
          "flex flex-col gap-3 sm:flex-row sm:items-end",
          hero
            ? "rounded border border-white/20 bg-ink/80 p-3 sm:gap-4 sm:p-4"
            : "rounded border border-white/10 bg-ink-soft p-3 sm:gap-4 sm:p-4",
          locked && "opacity-75",
        )}
      >
        <label className="flex-1">
          <span
            className={cn(
              "mb-2 block text-xs font-medium tracking-wide",
              hero ? "text-white/60" : "text-white/55",
            )}
          >
            Ask the concierge
          </span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={large ? 3 : 2}
            placeholder={PLACEHOLDER}
            disabled={locked || loading}
            className={cn(
              "field",
              hero && "border-white/15 bg-black/50 placeholder:text-white/30",
              !hero && "bg-ink/50",
              locked && "cursor-not-allowed opacity-80",
            )}
          />
        </label>
        <button
          type="submit"
          disabled={locked || loading || !text.trim()}
          className="btn-primary h-12 shrink-0 px-8"
        >
          {loading ? "Researching…" : "Ask"}
        </button>
      </div>
      {locked ? (
        <p
          className={cn(
            "mt-3 text-sm",
            hero ? "text-white/55" : "text-amber-200/80",
          )}
        >
          Connect your wallet to ask the concierge.
        </p>
      ) : (
        hero && (
          <p className="mt-3 text-sm text-white/35">
            Dubai under $600 · breakfast · pool · fast WiFi
          </p>
        )
      )}
    </form>
  );
}
