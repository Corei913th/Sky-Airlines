import type { Booking } from '@sky-airlines/contracts';
import { ROUTES } from '@/constants/routes';

// A calendar date, year-month-day, is the first part of an ISO date-time.
const DATE_LENGTH = 10;

export function expiredSearchUrl({ slices }: Booking): string {
  const first = slices[0];
  if (!first) return ROUTES.flights;
  const params = new URLSearchParams({
    origin: first.origin,
    destination: first.destination,
    departureDate: first.departingAt.slice(0, DATE_LENGTH),
  });
  return `${ROUTES.flights}?${params.toString()}`;
}
