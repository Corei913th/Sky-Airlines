import type { AdminBookingRow, AdminBookingsQuery, AdminPage } from '@sky-airlines/contracts';

/** Every customer's bookings: only admin routes may use it. */
export abstract class BookingListReader {
  /**
   * Lists bookings, in the order asked (newest first by default).
   *
   * @param query The page, an optional status, `q` matched on the reference or the customer's e-mail, and the
   * first leg's departure days (`from`, `to`, included) and `destination`.
   * @returns {Promise<AdminPage<AdminBookingRow>>} One page and the total that matches.
   */
  abstract read(query: AdminBookingsQuery): Promise<AdminPage<AdminBookingRow>>;
}
