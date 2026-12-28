import type { BaggageType } from './baggage';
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
  /** The supplier's id, which the seat maps refer to; not kept in a booking. */
  id?: string;
  /** Who sits where; only on a booking with seats. */
  seats?: Array<{ traveller: string; designator: string }>;
  /** Bags added to this flight; only on a booking that bought some. */
  bags?: Array<{
    traveller: string;
    type: BaggageType;
    quantity: number;
    maxWeightKg: number | null;
  }>;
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
  /** `false` above the ceiling of one Mobile Money payment. */
  payableByMobileMoney: boolean;
  slices: FlightSlice[];
}

/** The traveller an offer expects, in the airline's words. */
export const PassengerSlotType = {
  ADULT: 'adult',
  CHILD: 'child',
  INFANT: 'infant_without_seat',
} as const;
export type PassengerSlotType = (typeof PassengerSlotType)[keyof typeof PassengerSlotType];

/** What a searched place is. */
export const PlaceType = {
  AIRPORT: 'airport',
  CITY: 'city',
} as const;
export type PlaceType = (typeof PlaceType)[keyof typeof PlaceType];

/** A traveller slot required by an offer before creating a booking. */
export interface OfferPassengerSlot {
  id: string;
  type: PassengerSlotType;
  age: number | null;
}

/** What `GET /flights/offers/:id` returns: fresh price, passenger slots and document flag. */
export interface FlightOfferDetail extends FlightOffer {
  passengers: OfferPassengerSlot[];
  identityDocumentsRequired: boolean;
}

export interface Place {
  type: PlaceType;
  iataCode: string;
  name: string;
  cityName: string | null;
  countryCode: string;
}
