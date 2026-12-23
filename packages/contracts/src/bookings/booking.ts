import type { FlightSlice, Money } from '../flights/offer';
import type { Gender, PassengerTitle } from '../passengers/passenger.schema';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMING'
  | 'CONFIRMED'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED';

/** Where the money is. Only `NONE` and `FAILED` may be paid; never ask twice while `UNDER_WAY` or `PAID`. */
export type BookingPayment = 'NONE' | 'UNDER_WAY' | 'FAILED' | 'PAID';

/** An offer closer to its end than this can no longer be paid: a mobile-money prompt takes minutes. */
export const MIN_OFFER_LIFE_MS = 10 * 60_000;

/** One traveller of a booking, frozen at booking time. */
export interface BookingTraveller {
  firstName: string;
  lastName: string;
  /** `YYYY-MM-DD`. */
  dateOfBirth: string;
  gender: Gender;
  title: PassengerTitle;
}

/** A booking as returned by `GET /bookings` and `GET /bookings/:id`. */
export interface Booking {
  id: string;
  status: BookingStatus;
  payment: BookingPayment;
  reference: string | null;
  expiresAt: string | null;
  total: Money;
  travellers: BookingTraveller[];
  slices: FlightSlice[];
  createdAt: string;
  cancelledAt: string | null;
}

/** Machine-readable `error.data.code` values returned by `/bookings/*` endpoints. */
export const BOOKING_ERROR = {
  PRICE_CHANGED: 'PRICE_CHANGED',
  OFFER_GONE: 'OFFER_GONE',
  IDENTITY_DOCUMENTS_REQUIRED: 'IDENTITY_DOCUMENTS_REQUIRED',
  TRAVELLERS_MISMATCH: 'TRAVELLERS_MISMATCH',
  NOT_PENDING: 'NOT_PENDING',
  NOT_CONFIRMED: 'NOT_CONFIRMED',
  SEAT_UNAVAILABLE: 'SEAT_UNAVAILABLE',
} as const;
