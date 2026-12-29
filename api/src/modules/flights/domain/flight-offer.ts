import type { BaggageType } from '@sky-airlines/contracts';
import type { Money } from '@/modules/shared/money/money';
import type { CabinClass } from './search-criteria';

export type { Money };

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
  /** The airline's fare, telling apart two prices of the same flight; not kept in a booking. */
  fareBasis?: string;
  /** Bags the fare includes, telling apart two fares of one code; not kept in a booking. */
  allowance?: string;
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

export interface FlightOffer {
  /** The supplier's identifier: what a booking will refer to. */
  id: string;
  owner: Airline;
  expiresAt: string;
  /** What the supplier charges, before the platform fee. */
  supplierTotal: Money;
  slices: FlightSlice[];
}
