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
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full min-w-0 flex-col overflow-hidden border border-line bg-ink-soft shadow-insetTop transition-colors hover:border-white/20"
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
            className="absolute inset-0 h-full w-full transition-opacity group-hover:opacity-95"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-ink-panel text-sm text-muted">
            Photo unavailable
          </div>
        )}
        <span className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-ink-soft to-transparent" />
        <span className="absolute right-3 top-3 border border-accent/35 bg-ink/90 px-2.5 py-1 font-mono text-[11px] lowercase tracking-wide text-accent-soft backdrop-blur-sm">
          {hotel.confidence}% match
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={openDetails}
              className="text-base font-semibold tracking-tight text-ink-bright transition-colors hover:text-accent-soft sm:text-lg"
            >
              {hotel.name}
            </Link>
            <p className="mt-1 line-clamp-1 text-sm text-white/55">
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
          <div className="border border-line bg-ink-panel/60 p-3">
            <p className="label-tech mb-2">▸ why this stay</p>
            <ul className="space-y-1.5">
              {reasons.slice(0, 3).map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-2 text-sm leading-snug text-white/70"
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
            → details
          </Link>
          {onAsk && (
            <button
              type="button"
              onClick={onAsk}
              className="btn-secondary h-9 px-3 text-sm"
            >
              ask about this
            </button>
          )}
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="btn-secondary h-9 px-3 text-sm"
            >
              {saving ? "saving…" : "↗ save"}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
