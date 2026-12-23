import type { Money } from './flight-offer';

/** A seat one passenger of the offer can take, and what the supplier charges for it. */
export interface SeatOption {
  serviceId: string;
  passengerId: string;
  price: Money;
}

export interface Seat {
  type: 'seat';
  designator: string;
  /** Empty when the seat cannot be chosen. */
  options: SeatOption[];
}

/** Anything else drawn in a row: aisle space, lavatory, galley, exit row. */
export interface CabinFeature {
  type: 'bassinet' | 'empty' | 'exit_row' | 'lavatory' | 'galley' | 'closet' | 'stairs';
}

export type CabinElement = Seat | CabinFeature;

export interface Cabin {
  deck: number;
  aisles: number;
  /** Front to back; each row is its sections from left to right. */
  rows: Array<{ sections: CabinElement[][] }>;
}

/** The plane of one segment of an offer. */
export interface SeatMap {
  segmentId: string;
  sliceId: string;
  cabins: Cabin[];
}
