import type { AdminBookingMoney } from '@sky-airlines/contracts';

/** A booking's refunds: only admin routes may use it. */
export abstract class BookingMoneyReader {
  /**
   * Reads what was refunded on a booking and what is left.
   *
   * @param bookingId The booking's identifier.
   * @returns {Promise<Omit<AdminBookingMoney, 'cancellation'>>} Zero `refundable` when nothing was paid.
   */
  abstract read(bookingId: string): Promise<Omit<AdminBookingMoney, 'cancellation'>>;
}
