"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

import type { SearchRecord } from "@/types";
import { truncateAddress } from "@/lib/utils";

type Props = {
  records: SearchRecord[];
};

export function HistoryTimeline({ records }: Props) {
  const reduceMotion = useReducedMotion();

  if (records.length === 0) {
    return (
      <div className="max-w-xl">
        <h2 className="text-lg font-semibold tracking-tight text-white">
          No saved research yet
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Ask the concierge — the top pick auto-saves on-chain when research
          finishes. You can also Save any card; after you approve the Monad
          transaction, it shows up here.
        </p>
        <Link href="/search" className="btn-primary mt-6 inline-flex">
          → concierge
        </Link>
      </div>
    );
  }

  return (
    <ol className="relative space-y-0 border-l border-white/10 pl-6">
      {records.map((r, i) => {
        const when = r.timestamp
          ? new Date(r.timestamp * 1000).toLocaleString()
          : "—";
        return (
          <motion.li
            key={`${r.searchHash}-${i}`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reduceMotion ? 0 : Math.min(i * 0.04, 0.24),
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative pb-8 last:pb-0"
          >
            <span className="absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-accent bg-ink" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold tracking-tight text-white">
                  {r.destination}
                </h3>
                <p className="mt-1 text-sm text-white/80">{r.recommendedHotel}</p>
              </div>
              <span className="shrink-0 font-mono text-xs text-accent-soft">
                {r.confidence}%
              </span>
            </div>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
              <div>
                Budget{" "}
                <span className="font-mono text-white/70">
                  ${r.budget || "—"}
                </span>
              </div>
              <div>{when}</div>
              <div>
                Hash{" "}
                <span className="font-mono text-white/70">
                  {truncateAddress(r.searchHash, 6)}
                </span>
              </div>
            </dl>
          </motion.li>
        );
      })}
    </ol>
  );
}
