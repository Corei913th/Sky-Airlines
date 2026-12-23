import type { FlightOffer, Money } from './flight-offer';

/** A traveller place in an offer. An order fills each one with a person, by `id`. */
export interface OfferPassengerSlot {
  id: string;
  type: 'adult' | 'child' | 'infant_without_seat';
  /** Set for children and infants: the age the search was made with. */
  age: number | null;
}

/** An offer read again just before booking: fresh price, and what an order needs. */
export interface OfferDetail extends FlightOffer {
  base: Money;
  tax: Money | null;
  passengers: OfferPassengerSlot[];
  /** When `true`, every traveller must give a passport or similar document to be booked. */
  identityDocumentsRequired: boolean;
}
