/** Shared LetMeFind types (mirror of backend Pydantic models). */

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
}

export interface SearchResponse {
  query: SearchRequest;
  recommendations: RankedHotel[];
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
