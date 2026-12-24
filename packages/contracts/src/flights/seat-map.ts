import type { Money } from './offer';

/** What a place on the cabin plan holds. */
export const CabinElementType = {
  SEAT: 'seat',
  BASSINET: 'bassinet',
  EMPTY: 'empty',
  EXIT_ROW: 'exit_row',
  LAVATORY: 'lavatory',
  GALLEY: 'galley',
  CLOSET: 'closet',
  STAIRS: 'stairs',
} as const;
export type CabinElementType = (typeof CabinElementType)[keyof typeof CabinElementType];

/** A seat one passenger of the offer can take, at the customer's price. */
export interface SeatOption {
  serviceId: string;
  passengerId: string;
  total: Money;
}

export interface Seat {
  type: typeof CabinElementType.SEAT;
  designator: string;
  /** Empty when the seat cannot be chosen. */
  options: SeatOption[];
}

export interface CabinFeature {
  type: Exclude<CabinElementType, typeof CabinElementType.SEAT>;
}

export type CabinElement = Seat | CabinFeature;

export interface Cabin {
  /** Front to back; each row is its sections from left to right. */
  rows: Array<{ sections: CabinElement[][] }>;
}

/** One entry of `GET /flights/offers/:id/seats`: the plane of one segment. */
export interface SeatMap {
  segmentId: string;
  cabins: Cabin[];
}
