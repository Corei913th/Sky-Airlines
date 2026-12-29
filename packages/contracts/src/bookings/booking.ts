import type { FlightSlice, Money } from '../flights/offer';
import type { Gender, PassengerTitle } from '../passengers/passenger.schema';

/** Where a booking stands. `CONFIRMING`: the airline has been asked, its answer is not known yet. */
export const BookingStatus = {
  PENDING: 'PENDING',
  CONFIRMING: 'CONFIRMING',
  CONFIRMED: 'CONFIRMED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

/** Where the money is. Only `NONE` and `FAILED` may be paid; never ask twice while `UNDER_WAY` or `PAID`. */
export const BookingPayment = {
  NONE: 'NONE',
  UNDER_WAY: 'UNDER_WAY',
  FAILED: 'FAILED',
  PAID: 'PAID',
} as const;
export type BookingPayment = (typeof BookingPayment)[keyof typeof BookingPayment];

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
  /** The Mobile Money ceiling when `total` is above it; `null` when Mobile Money can pay it. */
  mobileMoneyMax: Money | null;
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
  BAGGAGE_UNAVAILABLE: 'BAGGAGE_UNAVAILABLE',
} as const;
