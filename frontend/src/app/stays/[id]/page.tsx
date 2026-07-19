"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";

import { AmenityFacilities } from "@/components/AmenityFacilities";
import { HotelGallery } from "@/components/HotelGallery";
import { TxStatusToast } from "@/components/TxStatusToast";
import { useSaveResearch } from "@/hooks/useSaveResearch";
import {
  getCachedHotel,
  getCachedSearchContext,
} from "@/lib/hotel-insights-store";
import type { RankedHotel } from "@/types";

function whyBullets(hotel: RankedHotel): string[] {
  if (hotel.matchReasons?.length) return hotel.matchReasons.slice(0, 5);
  if (hotel.explanation) return [hotel.explanation];
  return [];
}

export default function StayDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = useMemo(() => {
    if (typeof rawId !== "string") return "";
    try {
      return decodeURIComponent(rawId);
    } catch {
      return rawId;
    }
  }, [rawId]);

  const { isConnected } = useAccount();
  const { save, reset, status, hash, error } = useSaveResearch();
  const [hotel, setHotel] = useState<RankedHotel | null>(null);
  const [ready, setReady] = useState(false);
  const [context, setContext] = useState(() => ({
    query: null as ReturnType<typeof getCachedSearchContext>["query"],
    userText: "",
  }));

  useEffect(() => {
    if (!id) {
      setHotel(null);
      setReady(true);
      return;
    }
    setHotel(getCachedHotel(id));
    setContext(getCachedSearchContext());
    setReady(true);
  }, [id]);

  const reasons = hotel ? whyBullets(hotel) : [];
  const backHref = context.userText
    ? `/search?q=${encodeURIComponent(context.userText)}`
    : "/search";

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="font-mono text-sm text-muted">loading stay…</p>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <Link
          href="/search"
          className="font-mono text-xs lowercase tracking-wide text-accent-soft underline-offset-2 hover:underline"
        >
          ← back to concierge
        </Link>
        <p className="label-tech mt-8">▸ not found</p>
        <h1 className="display mt-3 text-[clamp(1.75rem,3.5vw,2.5rem)] text-white">
          stay not found
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
          Open a recommendation from your concierge results to see the full
          detail page. Run a Find, then choose details on any card.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="font-mono text-xs lowercase tracking-wide text-accent-soft underline-offset-2 hover:underline"
        >
          ← back to results
        </Link>
        <span className="font-mono text-[11px] lowercase tracking-wide text-accent-soft">
          {hotel.confidence}% match
        </span>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(17rem,0.8fr)] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-10">
          <div>
            <div className="relative overflow-hidden border border-white/10 bg-ink-panel">
              {hotel.image ? (
                <HotelGallery
                  src={hotel.image}
                  alt={hotel.name}
                  className="aspect-[16/10] w-full"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full items-center justify-center text-sm text-muted">
                  Photo unavailable
                </div>
              )}
            </div>

            <h1 className="display mt-6 text-[clamp(1.75rem,3.5vw,2.6rem)] leading-[1.15] text-white">
              {hotel.name}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {[hotel.location, hotel.source].filter(Boolean).join(" · ")}
            </p>
          </div>

          {hotel.description ? (
            <section>
              <h2 className="label-tech">▸ about this stay</h2>
              <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-white/85">
                {hotel.description}
              </p>
            </section>
          ) : null}

          <AmenityFacilities hotel={hotel} />

          {reasons.length > 0 ? (
            <section>
              <h2 className="label-tech">▸ why this match</h2>
              <ul className="mt-4 space-y-2.5">
                {reasons.map((reason) => (
                  <li
                    key={reason}
                    className="flex items-start gap-2.5 text-sm leading-snug text-white/80"
                  >
                    <span
                      className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-soft"
                      aria-hidden
                    />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="border border-white/10 bg-ink-soft p-5 sm:p-6 lg:sticky lg:top-20">
          <p className="label-tech mb-3">▸ booking</p>
          {hotel.price != null ? (
            <p className="font-mono text-2xl tracking-tight text-accent-soft">
              ${Math.round(hotel.price)}
              <span className="ml-2 font-sans text-sm font-normal text-muted">
                est. / night
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted">Price estimate unavailable</p>
          )}

          <div className="mt-3 space-y-1 text-sm text-white/70">
            {hotel.rating > 0 && (
              <p>
                {hotel.rating.toFixed(1)} rating
                {hotel.reviewCount > 0
                  ? ` · ${hotel.reviewCount.toLocaleString()} reviews`
                  : ""}
              </p>
            )}
            {hotel.location ? (
              <p className="text-muted">{hotel.location}</p>
            ) : null}
          </div>

          {hotel.explanation ? (
            <p className="mt-5 border-t border-white/10 pt-5 text-sm leading-relaxed text-white/85">
              {hotel.explanation}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col gap-2">
            <a
              href={hotel.bookingUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary h-11 w-full"
            >
              ↗ continue to booking
            </a>
            {isConnected && context.query && (
              <button
                type="button"
                disabled={status === "pending"}
                onClick={() => void save(context.query!, hotel)}
                className="btn-secondary h-11 w-full"
              >
                {status === "pending"
                  ? "saving…"
                  : status === "success"
                    ? "saved on-chain"
                    : "↗ save research"}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/search?q=${encodeURIComponent(
                    `Tell me more about ${hotel.name}`,
                  )}`,
                )
              }
              className="btn-secondary h-11 w-full"
            >
              → ask about this stay
            </button>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Booking happens on the listing site. LetMeFind researches and
            explains the match — it does not process hotel payments.
          </p>
        </aside>
      </div>

      <TxStatusToast
        status={status}
        hash={hash}
        error={error}
        onClose={reset}
      />
    </div>
  );
}
