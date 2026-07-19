"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

import { HotelGallery } from "@/components/HotelGallery";
import { cacheHotel, stayPath } from "@/lib/hotel-insights-store";
import type { RankedHotel } from "@/types";

type Props = {
  hotel: RankedHotel;
  onSave?: () => void;
  onAsk?: () => void;
  saving?: boolean;
};

function whyBullets(hotel: RankedHotel): string[] {
  if (hotel.matchReasons?.length) return hotel.matchReasons.slice(0, 5);
  if (hotel.explanation) return [hotel.explanation];
  return [];
}

export function RecommendationCard({
  hotel,
  onSave,
  onAsk,
  saving,
}: Props) {
  const reduceMotion = useReducedMotion();
  const reasons = whyBullets(hotel);
  const href = stayPath(hotel.id);

  const openDetails = () => {
    cacheHotel(hotel);
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full min-w-0 flex-col overflow-hidden border border-white/10 bg-ink-soft"
    >
      <Link
        href={href}
        onClick={openDetails}
        className="relative block h-44 w-full shrink-0 sm:h-48"
      >
        {hotel.image ? (
          <HotelGallery
            src={hotel.image}
            alt={hotel.name}
            className="absolute inset-0 h-full w-full transition-opacity hover:opacity-95"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-ink-panel text-sm text-muted">
            Photo unavailable
          </div>
        )}
        <span className="absolute right-3 top-3 border border-accent/40 bg-ink/85 px-2.5 py-1 font-mono text-xs font-semibold text-accent-soft backdrop-blur-sm">
          {hotel.confidence}% Match
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={openDetails}
              className="text-base font-semibold tracking-tight text-white transition-colors hover:text-accent-soft sm:text-lg"
            >
              {hotel.name}
            </Link>
            <p className="mt-1 line-clamp-1 text-sm text-white/65">
              {hotel.location || hotel.source}
            </p>
          </div>
          {hotel.price != null && (
            <p className="shrink-0 text-right font-mono text-sm text-accent-soft">
              ${Math.round(hotel.price)}
              <span className="block text-[11px] font-sans font-normal text-muted">
                est. / night
              </span>
            </p>
          )}
        </div>

        {reasons.length > 0 && (
          <div className="rounded border border-white/10 bg-black/25 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-soft">
              Why I recommend this
            </p>
            <ul className="space-y-1.5">
              {reasons.slice(0, 3).map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-2 text-sm leading-snug text-white/75"
                >
                  <span
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                    aria-hidden
                  />
                  <span className="line-clamp-2">{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2">
          <Link
            href={href}
            onClick={openDetails}
            className="btn-primary h-9 px-3 text-sm"
          >
            View details
          </Link>
          {onAsk && (
            <button
              type="button"
              onClick={onAsk}
              className="btn-secondary h-9 px-3 text-sm"
            >
              Ask about this stay
            </button>
          )}
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="btn-secondary h-9 px-3 text-sm"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
