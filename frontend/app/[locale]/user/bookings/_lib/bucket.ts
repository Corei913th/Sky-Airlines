import type { Booking, BookingStatus } from '@sky-airlines/contracts';
import { awaitsPayment } from '@/lib/awaits-payment';

export const TABS = ['a-venir', 'passes', 'annules'] as const;
export type TripTab = (typeof TABS)[number];

const TAB_OF_STATUS: Record<Exclude<BookingStatus, 'CONFIRMED'>, TripTab> = {
  PENDING: 'a-venir',
  CONFIRMING: 'a-venir',
  FAILED: 'annules',
  CANCELLED: 'annules',
  EXPIRED: 'annules',
};

const time = (iso: string) => Date.parse(iso);
const departureOf = (booking: Booking) => time(booking.slices[0].departingAt);
const arrivalOf = (booking: Booking) => time(booking.slices[booking.slices.length - 1].arrivingAt);

/** A `PENDING` booking whose price window is over is shown, and sorted, as `EXPIRED`. */
export function effectiveStatus(booking: Booking, now: number): BookingStatus {
  const lapsed = booking.expiresAt !== null && time(booking.expiresAt) <= now;
  return awaitsPayment(booking) && lapsed ? 'EXPIRED' : booking.status;
}

export function tabOf(booking: Booking, now: number): TripTab {
  const status = effectiveStatus(booking, now);
  if (status !== 'CONFIRMED') return TAB_OF_STATUS[status];
  return arrivalOf(booking) >= now ? 'a-venir' : 'passes';
}

const ORDER: Record<TripTab, (a: Booking, b: Booking) => number> = {
  'a-venir': (a, b) => departureOf(a) - departureOf(b),
  passes: (a, b) => departureOf(b) - departureOf(a),
  annules: (a, b) => time(b.createdAt) - time(a.createdAt),
};

export function groupTrips(bookings: Booking[], now: number): Record<TripTab, Booking[]> {
  const groups: Record<TripTab, Booking[]> = { 'a-venir': [], passes: [], annules: [] };
  for (const booking of bookings) groups[tabOf(booking, now)].push(booking);
  for (const tab of TABS) groups[tab].sort(ORDER[tab]);
  return groups;
}
