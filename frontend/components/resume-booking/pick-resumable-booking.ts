import type { Booking } from '@sky-airlines/contracts';

export function pickResumableBooking(bookings: readonly Booking[], now: number): Booking | null {
  const open = bookings.filter(
    (booking) =>
      booking.status === 'PENDING' &&
      booking.slices.length > 0 &&
      (booking.expiresAt === null || Date.parse(booking.expiresAt) > now),
  );
  open.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return open[0] ?? null;
}
