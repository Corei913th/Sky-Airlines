import type { Booking } from '@sky-airlines/contracts';
import { canPay } from '@/lib/can-pay';

export function pickResumableBooking(bookings: readonly Booking[], now: number): Booking | null {
  const open = bookings.filter((booking) => booking.slices.length > 0 && canPay(booking, now));
  open.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return open[0] ?? null;
}
