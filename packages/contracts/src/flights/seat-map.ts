import type { Money } from './offer';

/** A seat one passenger of the offer can take, at the customer's price. */
export interface SeatOption {
  serviceId: string;
  passengerId: string;
  total: Money;
}

export interface Seat {
  type: 'seat';
  designator: string;
  /** Empty when the seat cannot be chosen. */
  options: SeatOption[];
}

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

/** One entry of `GET /flights/offers/:id/seats`: the plane of one segment. */
export interface SeatMap {
  segmentId: string;
  sliceId: string;
  cabins: Cabin[];
}
