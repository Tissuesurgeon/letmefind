export interface SearchRequest {
  destination: string;
  budget: number | null;
  checkIn: string | null;
  checkOut: string | null;
  amenities: string[];
  preferences: string[];
}

export interface Hotel {
  id: string;
  name: string;
  price: number | null;
  rating: number;
  location: string;
  image: string;
  bookingUrl: string;
  amenities: string[];
  reviewCount: number;
  description: string;
  /** Domain label e.g. booking.com, tripadvisor.com, merged */
  source: string;
}

export interface RankedHotel extends Hotel {
  confidence: number;
  explanation: string;
  isTopMatch: boolean;
  /** Dimension-fit / why bullets for concierge cards */
  matchReasons?: string[];
}

export interface SearchResponse {
  query: SearchRequest;
  recommendations: RankedHotel[];
  /** Turn-level concierge prose shown above the card grid */
  assistantMessage?: string;
}

export interface CreditsResponse {
  address: string;
  credits: number;
  packPriceWei: string;
  packCredits: number;
}

export interface SaveRequest {
  address: string;
  query: SearchRequest;
  hotel: RankedHotel;
}

export interface SaveResponse {
  destination: string;
  budget: number;
  recommendedHotel: string;
  confidence: number;
  searchHash: `0x${string}`;
}

export interface SearchRecord {
  user: string;
  destination: string;
  budget: number;
  recommendedHotel: string;
  confidence: number;
  timestamp: number;
  searchHash: `0x${string}`;
}

export interface HistoryResponse {
  searches: SearchRecord[];
}
