import type { CabinClass } from './search.schema';

/** Decimal string (never a float) and its ISO 4217 currency. */
export interface Money {
  amount: string;
  currency: string;
}

export interface Airline {
  code: string;
  name: string;
  logoUrl?: string | null;
}

export interface FlightSegment {
  origin: string;
  originName: string;
  destination: string;
  destinationName: string;
  /** Local time at the airport, as the supplier gives it (no offset). */
  departingAt: string;
  arrivingAt: string;
  carrier: Airline;
  operatedBy: Airline;
  flightNumber: string;
  aircraft: string | null;
  cabinClass: CabinClass | null;
  durationMinutes: number;
}

/** One direction of a trip: the segments between two places. */
export interface FlightSlice {
  origin: string;
  originName: string;
  destination: string;
  destinationName: string;
  departingAt: string;
  arrivingAt: string;
  durationMinutes: number;
  segments: FlightSegment[];
}

/** What `POST /flights/search` returns: the supplier price is already the customer's (platform fee included). */
export interface FlightOffer {
  id: string;
  owner: Airline;
  expiresAt: string;
  total: Money;
  slices: FlightSlice[];
}

export interface Place {
  type: 'airport' | 'city';
  iataCode: string;
  name: string;
  cityName: string | null;
  countryCode: string;
}
