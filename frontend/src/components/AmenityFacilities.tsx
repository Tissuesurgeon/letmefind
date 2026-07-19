"use client";

import {
  discoverAmenities,
  groupAmenities,
  popularAmenities,
  type AmenityItem,
} from "@/lib/amenities";
import { cn } from "@/lib/utils";
import type { RankedHotel } from "@/types";

/** Minimal line icons — Booking.com-style facility row, no emoji. */
function FacilityIcon({ id }: { id: string }) {
  const common = "h-[18px] w-[18px] shrink-0 text-white/80";
  switch (id) {
    case "free_wifi":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M5 12.5c3.5-3.2 10.5-3.2 14 0" />
          <path d="M8.5 16c2-1.8 5-1.8 7 0" />
          <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "pool":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M4 18c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0" />
          <path d="M8 6v8M12 4v10M16 7v7" />
        </svg>
      );
    case "parking":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="4" y="3" width="12" height="18" rx="1.5" />
          <path d="M8 8h4a3 3 0 0 1 0 6H8V8z" />
        </svg>
      );
    case "breakfast":
    case "restaurant":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M4 10h16M6 10v9M18 10v9M9 5v5M15 5v5" />
        </svg>
      );
    case "bar":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M7 4h10l-1.5 7H8.5L7 4zM12 11v7M9 21h6" />
        </svg>
      );
    case "fitness":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M6 9v6M9 7v10M15 7v10M18 9v6M9 12h6" />
        </svg>
      );
    case "spa":
    case "sauna":
    case "hot_tub":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M6 14c2-3 4-3 6 0s4 3 6 0" />
          <path d="M8 9c.8-1 1.6-1 2.4 0M14 8c.8-1 1.6-1 2.4 0" />
          <path d="M5 18h14" />
        </svg>
      );
    case "ac":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="3" y="5" width="18" height="8" rx="1.5" />
          <path d="M7 17c1-.8 2-.8 3 0s2 .8 3 0 2-.8 3 0" />
        </svg>
      );
    case "beach":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M12 4v10M8 18c2-1.5 6-1.5 8 0" />
          <path d="M12 14l6-4" />
        </svg>
      );
    case "front_desk_24h":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l3 2" />
        </svg>
      );
    default:
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M5 12.5l4 4L19 7" />
        </svg>
      );
  }
}

function FacilityCell({ item }: { item: AmenityItem }) {
  return (
    <li className="flex items-center gap-3 py-1 text-sm text-white/90">
      <FacilityIcon id={item.id} />
      <span className="leading-snug">{item.label}</span>
    </li>
  );
}

type Props = {
  hotel: RankedHotel;
  className?: string;
};

export function AmenityFacilities({ hotel, className }: Props) {
  const all = discoverAmenities({
    amenities: hotel.amenities,
    description: hotel.description,
    name: hotel.name,
    location: hotel.location,
  });
  const popular = popularAmenities(all);
  const groups = groupAmenities(all);

  if (all.length === 0) {
    return (
      <section className={className}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          Facilities
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          No facilities were found in the listing data. Check the booking site
          for the full list.
        </p>
      </section>
    );
  }

  return (
    <section className={cn("space-y-8", className)}>
      <div>
        <h2 className="text-base font-semibold tracking-tight text-white">
          Most popular facilities
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((item) => (
            <FacilityCell key={item.id} item={item} />
          ))}
        </ul>
      </div>

      {groups.length > 0 && (
        <div>
          <h2 className="text-base font-semibold tracking-tight text-white">
            Facilities of {hotel.name}
          </h2>
          <div className="mt-5 grid gap-8 sm:grid-cols-2">
            {groups.map((group) => (
              <div key={group.category}>
                <h3 className="text-sm font-medium text-white/90">
                  {group.category}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {group.items.map((item) => (
                    <FacilityCell key={`${group.category}-${item.id}`} item={item} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
