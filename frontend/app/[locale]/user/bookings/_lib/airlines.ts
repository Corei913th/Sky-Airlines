import type { Booking } from '@sky-airlines/contracts';
import { tripRoute } from './trip-route';

/** The airlines shown on the trip cards, one each, by name. */
export function airlinesOf(bookings: Booking[]) {
  const byCode = new Map(bookings.map((b) => [tripRoute(b).airline.code, tripRoute(b).airline]));
  return [...byCode.values()].sort((a, b) => a.name.localeCompare(b.name));
}
