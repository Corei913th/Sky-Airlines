import type { BaggageType, IncludedBaggage } from '@sky-airlines/contracts';
import type { Money } from './flight-offer';

/** A bag one passenger of the offer can add, at the supplier's price for one. */
export interface BaggageService {
  serviceId: string;
  passengerId: string;
  /** The flights it covers. */
  segmentIds: string[];
  type: BaggageType;
  maxWeightKg: number | null;
  maxQuantity: number;
  price: Money;
}

/** What an offer includes and what it sells on top. */
export interface SupplierBaggage {
  included: IncludedBaggage[];
  options: BaggageService[];
}
