import type { Money } from './offer';

export const BaggageType = {
  CHECKED: 'checked',
  CARRY_ON: 'carry_on',
} as const;
export type BaggageType = (typeof BaggageType)[keyof typeof BaggageType];

/** What the fare already includes for one passenger on one flight. */
export interface IncludedBaggage {
  passengerId: string;
  segmentId: string;
  type: BaggageType;
  quantity: number;
}

/** A bag one passenger can add, at the customer's price for one. */
export interface BaggageOption {
  serviceId: string;
  passengerId: string;
  /** The flights it covers. */
  segmentIds: string[];
  type: BaggageType;
  maxWeightKg: number | null;
  maxQuantity: number;
  total: Money;
}

/** What `GET /flights/offers/:id/baggage` returns. */
export interface OfferBaggage {
  included: IncludedBaggage[];
  options: BaggageOption[];
}
