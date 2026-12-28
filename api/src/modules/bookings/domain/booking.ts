import type { BaggageType, BookingPayment } from '@sky-airlines/contracts';
import type { FlightSlice, Money } from '../../flights/domain/flight-offer';
import type { Gender, PassengerTitle } from '../../passengers/domain/passenger-profile';

export const BookingStatus = {
  PENDING: 'PENDING',
  CONFIRMING: 'CONFIRMING',
  CONFIRMED: 'CONFIRMED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;

export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

/** One traveller of a booking, frozen as given at booking time. */
export interface Traveller {
  firstName: string;
  lastName: string;
  /** `YYYY-MM-DD`. */
  dateOfBirth: string;
  gender: Gender;
  title: PassengerTitle;
}

/** A traveller ready to be booked, with the saved profile they came from, if any. */
export type BookedTraveller = Traveller & { profileId?: string };

export interface BookingContact {
  email: string;
  /** International format, e.g. `+33612345678`. */
  phone: string;
}

/** A seat bought with a booking, for one traveller on one flight. */
export interface BookedSeat {
  serviceId: string;
  /** The supplier's segment and passenger slot. */
  segmentId: string;
  offerPassengerId: string;
  designator: string;
  supplierPrice: Money;
  /** What the customer pays for it, platform fee included. */
  price: Money;
}

/** Bags bought with a booking, for one traveller. */
export interface BookedBag {
  serviceId: string;
  /** The supplier's passenger slot and the flights covered. */
  offerPassengerId: string;
  segmentIds: string[];
  type: BaggageType;
  maxWeightKg: number | null;
  quantity: number;
  /** The supplier's price for one. */
  supplierPrice: Money;
  /** What the customer pays for one, platform fee included, and for all of them. */
  price: Money;
  total: Money;
}

/** What a booking is created from: everything is a snapshot, so nothing depends on the supplier afterwards. */
export interface NewBooking {
  /** The offer the customer chose: one PENDING booking per user and chosen offer. */
  requestedOfferId: string;
  /** This booking's own offer for the same flights, the one that will be ordered. */
  offerId: string;
  /** When the offer stops being bookable. */
  expiresAt: Date;
  supplierBase: Money;
  supplierTax: Money | null;
  /** The seats' and bags' part of `supplierTotal`. */
  supplierServices: Money;
  /** The supplier's amounts are in the supplier's currency, the platform's fee and the customer's total in the platform's. */
  supplierTotal: Money;
  platformFee: Money;
  customerTotal: Money;
  contact: BookingContact;
  travellers: Array<Traveller & { profileId?: string; offerPassengerId: string }>;
  slices: FlightSlice[];
  seats: BookedSeat[];
  bags: BookedBag[];
}

export interface Booking {
  id: string;
  status: BookingStatus;
  payment: BookingPayment;
  /** The airline's booking reference, once the booking is confirmed. */
  reference: string | null;
  expiresAt: Date | null;
  /** What the customer pays: supplier price plus platform fee. */
  total: Money;
  /** The Mobile Money ceiling when `total` is above it; `null` when Mobile Money can pay it. */
  mobileMoneyMax: Money | null;
  travellers: Traveller[];
  slices: FlightSlice[];
  createdAt: Date;
  cancelledAt: Date | null;
}

/** A booking still waiting for its supplier order's outcome. */
export interface ConfirmingBooking {
  booking: BookingToConfirm;
  /** When it was taken to be ordered. */
  since: Date;
}

/** A booking being confirmed: what the supplier order needs, on top of what the customer sees. */
export interface BookingToConfirm extends Booking {
  offerId: string;
  /** What the supplier is paid, in the supplier's currency. */
  supplierTotal: Money;
  /** The supplier's services bought with it (seats and bags). */
  services: Array<{ id: string; quantity: number }>;
  contact: BookingContact;
  travellers: Array<Traveller & { offerPassengerId: string }>;
}
