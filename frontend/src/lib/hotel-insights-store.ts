import type { RankedHotel, SearchRequest } from "@/types";

const STORAGE_KEY = "letmefind:hotel-insights";

export type HotelInsightsSnapshot = {
  hotels: Record<string, RankedHotel>;
  query: SearchRequest | null;
  userText: string;
  updatedAt: number;
};

function empty(): HotelInsightsSnapshot {
  return { hotels: {}, query: null, userText: "", updatedAt: 0 };
}

function read(): HotelInsightsSnapshot {
  if (typeof window === "undefined") return empty();
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as HotelInsightsSnapshot;
    if (!parsed?.hotels || typeof parsed.hotels !== "object") return empty();
    return parsed;
  } catch {
    return empty();
  }
}

function write(snapshot: HotelInsightsSnapshot) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    /* private mode / quota */
  }
}

/** Cache ranked hotels from a concierge turn for the detail page. */
export function cacheSearchResults(opts: {
  hotels: RankedHotel[];
  query?: SearchRequest | null;
  userText?: string;
}) {
  const prev = read();
  const hotels = { ...prev.hotels };
  for (const hotel of opts.hotels) {
    if (hotel?.id) hotels[hotel.id] = hotel;
  }
  write({
    hotels,
    query: opts.query ?? prev.query,
    userText: opts.userText ?? prev.userText,
    updatedAt: Date.now(),
  });
}

export function cacheHotel(hotel: RankedHotel) {
  if (!hotel?.id) return;
  const prev = read();
  write({
    ...prev,
    hotels: { ...prev.hotels, [hotel.id]: hotel },
    updatedAt: Date.now(),
  });
}

export function getCachedHotel(id: string): RankedHotel | null {
  const hotel = read().hotels[id];
  return hotel ?? null;
}

export function getCachedSearchContext(): {
  query: SearchRequest | null;
  userText: string;
} {
  const snap = read();
  return { query: snap.query, userText: snap.userText };
}

export function stayPath(hotelId: string): string {
  return `/stays/${encodeURIComponent(hotelId)}`;
}
