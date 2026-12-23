import { MIN_OFFER_LIFE_MS, type Booking } from '@sky-airlines/contracts';
import { awaitsPayment } from './awaits-payment';

/** The server would accept a payment now: nothing under way, and the offer lasts long enough. */
export const canPay = (booking: Booking, now: number) =>
  awaitsPayment(booking) &&
  (booking.expiresAt === null || Date.parse(booking.expiresAt) - MIN_OFFER_LIFE_MS > now);
