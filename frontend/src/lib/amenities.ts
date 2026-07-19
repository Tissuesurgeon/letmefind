export type AmenityCategory =
  | "Popular"
  | "Outdoors"
  | "Wellness"
  | "Food & drink"
  | "Room"
  | "Bathroom"
  | "Family"
  | "Business"
  | "Accessibility"
  | "General";

export type AmenityItem = {
  id: string;
  label: string;
  category: AmenityCategory;
  popular: boolean;
};

type CatalogEntry = {
  id: string;
  label: string;
  category: AmenityCategory;
  popular?: boolean;
  patterns: string[];
};

/** Booking.com-style facility catalog used for discovery + grouping. */
const CATALOG: CatalogEntry[] = [
  { id: "free_wifi", label: "Free WiFi", category: "Popular", popular: true, patterns: ["free wifi", "free wi-fi", "wifi", "wi-fi", "wireless"] },
  { id: "pool", label: "Swimming pool", category: "Popular", popular: true, patterns: ["swimming pool", "outdoor pool", "indoor pool", "pool"] },
  { id: "parking", label: "Parking", category: "Popular", popular: true, patterns: ["free parking", "parking", "car park"] },
  { id: "breakfast", label: "Breakfast", category: "Popular", popular: true, patterns: ["free breakfast", "breakfast included", "breakfast"] },
  { id: "restaurant", label: "Restaurant", category: "Food & drink", popular: true, patterns: ["restaurant"] },
  { id: "bar", label: "Bar", category: "Food & drink", popular: true, patterns: ["bar", "lounge bar"] },
  { id: "fitness", label: "Fitness center", category: "Wellness", popular: true, patterns: ["fitness center", "fitness centre", "gym"] },
  { id: "spa", label: "Spa", category: "Wellness", popular: true, patterns: ["spa", "wellness"] },
  { id: "ac", label: "Air conditioning", category: "Popular", popular: true, patterns: ["air conditioning", "air-conditioned", "a/c"] },
  { id: "front_desk_24h", label: "24-hour front desk", category: "Popular", popular: true, patterns: ["24-hour front desk", "24 hour front desk", "24h front desk"] },
  { id: "airport_shuttle", label: "Airport shuttle", category: "Popular", popular: true, patterns: ["airport shuttle", "airport transfer"] },
  { id: "non_smoking", label: "Non-smoking rooms", category: "Popular", popular: true, patterns: ["non-smoking", "non smoking", "smoke-free"] },
  { id: "family_rooms", label: "Family rooms", category: "Family", popular: true, patterns: ["family rooms", "family room"] },
  { id: "room_service", label: "Room service", category: "Food & drink", popular: true, patterns: ["room service"] },
  { id: "beach", label: "Beach", category: "Outdoors", popular: true, patterns: ["private beach", "beachfront", "beach access", "beach"] },
  { id: "hot_tub", label: "Hot tub/Jacuzzi", category: "Wellness", popular: true, patterns: ["hot tub", "jacuzzi", "whirlpool"] },
  { id: "sauna", label: "Sauna", category: "Wellness", patterns: ["sauna"] },
  { id: "garden", label: "Garden", category: "Outdoors", patterns: ["garden"] },
  { id: "terrace", label: "Terrace", category: "Outdoors", patterns: ["terrace"] },
  { id: "balcony", label: "Balcony", category: "Outdoors", patterns: ["balcony"] },
  { id: "bbq", label: "BBQ facilities", category: "Outdoors", patterns: ["bbq", "barbecue"] },
  { id: "elevator", label: "Elevator", category: "General", patterns: ["elevator", "lift"] },
  { id: "concierge", label: "Concierge", category: "General", patterns: ["concierge"] },
  { id: "laundry", label: "Laundry", category: "General", patterns: ["laundry", "washing machine"] },
  { id: "luggage", label: "Luggage storage", category: "General", patterns: ["luggage storage", "baggage storage"] },
  { id: "safe", label: "Safety deposit box", category: "General", patterns: ["safety deposit", "in-room safe"] },
  { id: "pets", label: "Pets allowed", category: "General", patterns: ["pets allowed", "pet friendly", "pet-friendly"] },
  { id: "wheelchair", label: "Wheelchair accessible", category: "Accessibility", patterns: ["wheelchair", "accessible rooms", "disabled access"] },
  { id: "ev_charging", label: "EV charging station", category: "General", patterns: ["ev charging", "electric vehicle"] },
  { id: "business", label: "Business center", category: "Business", patterns: ["business center", "business centre", "meeting room", "conference"] },
  { id: "kids_club", label: "Kids' club", category: "Family", patterns: ["kids club", "kids' club"] },
  { id: "playground", label: "Playground", category: "Family", patterns: ["playground"] },
  { id: "minibar", label: "Minibar", category: "Room", patterns: ["minibar", "mini-bar"] },
  { id: "kitchen", label: "Kitchen", category: "Room", patterns: ["kitchenette", "kitchen"] },
  { id: "tv", label: "Flat-screen TV", category: "Room", patterns: ["flat-screen tv", "flat screen tv", "smart tv", "cable tv"] },
  { id: "bathtub", label: "Bathtub", category: "Bathroom", patterns: ["bathtub", "bath tub"] },
  { id: "shower", label: "Shower", category: "Bathroom", patterns: ["shower"] },
  { id: "hairdryer", label: "Hairdryer", category: "Bathroom", patterns: ["hairdryer", "hair dryer"] },
  { id: "toiletries", label: "Free toiletries", category: "Bathroom", patterns: ["free toiletries", "toiletries"] },
];

const CATEGORY_ORDER: AmenityCategory[] = [
  "Popular",
  "Outdoors",
  "Wellness",
  "Food & drink",
  "Room",
  "Bathroom",
  "Family",
  "Business",
  "Accessibility",
  "General",
];

function matchCatalog(token: string): AmenityItem | null {
  const t = token.toLowerCase().trim();
  if (!t) return null;
  for (const entry of CATALOG) {
    if (
      t === entry.label.toLowerCase() ||
      entry.patterns.some((p) => t === p || t.includes(p) || p.includes(t))
    ) {
      return {
        id: entry.id,
        label: entry.label,
        category: entry.category === "Popular" ? "Popular" : entry.category,
        popular: Boolean(entry.popular),
      };
    }
  }
  return null;
}

/**
 * Discover every facility we can from structured amenities + description text
 * (same approach OTAs use: map free text onto a known facilities list).
 */
export function discoverAmenities(opts: {
  amenities?: string[] | string | null;
  description?: string | null;
  name?: string | null;
  location?: string | null;
}): AmenityItem[] {
  const rawItems =
    typeof opts.amenities === "string"
      ? [opts.amenities]
      : Array.isArray(opts.amenities)
        ? opts.amenities.map(String)
        : [];

  const blob = [opts.name, opts.location, opts.description, ...rawItems]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const byId = new Map<string, AmenityItem>();

  for (const entry of CATALOG) {
    const ordered = [...entry.patterns].sort((a, b) => b.length - a.length);
    if (ordered.some((p) => blob.includes(p))) {
      byId.set(entry.id, {
        id: entry.id,
        label: entry.label,
        category: entry.popular ? "Popular" : entry.category,
        popular: Boolean(entry.popular),
      });
    }
  }

  // Keep unknown short tokens from the API that didn't match the catalog
  for (const raw of rawItems) {
    for (const chunk of raw.split(/[,;|/•·\n]+/)) {
      const token = chunk.trim();
      if (!token || token.length > 40 || token.split(/\s+/).length > 5) continue;
      const hit = matchCatalog(token);
      if (hit) {
        byId.set(hit.id, hit);
        continue;
      }
      const id = `custom-${token.toLowerCase()}`;
      if (!byId.has(id)) {
        byId.set(id, {
          id,
          label: token.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          category: "General",
          popular: false,
        });
      }
    }
  }

  return Array.from(byId.values());
}

export function popularAmenities(items: AmenityItem[]): AmenityItem[] {
  const popular = items.filter((a) => a.popular);
  return (popular.length ? popular : items).slice(0, 12);
}

export function groupAmenities(
  items: AmenityItem[],
): { category: AmenityCategory; items: AmenityItem[] }[] {
  const map = new Map<AmenityCategory, AmenityItem[]>();
  for (const item of items) {
    // Popular facilities are shown in the highlight grid; still list under real category when not Popular-only
    const cat =
      item.category === "Popular"
        ? item.id === "restaurant" || item.id === "bar" || item.id === "room_service"
          ? "Food & drink"
          : item.id === "fitness" || item.id === "spa" || item.id === "hot_tub"
            ? "Wellness"
            : item.id === "beach"
              ? "Outdoors"
              : item.id === "family_rooms"
                ? "Family"
                : "General"
        : item.category;
    const list = map.get(cat) ?? [];
    list.push(item);
    map.set(cat, list);
  }

  return CATEGORY_ORDER.filter((c) => (map.get(c)?.length ?? 0) > 0).map(
    (category) => ({
      category,
      items: map.get(category)!,
    }),
  );
}

/** @deprecated use discoverAmenities */
export function formatAmenities(
  raw: string[] | string | undefined | null,
): string[] {
  return discoverAmenities({ amenities: raw }).map((a) => a.label);
}
