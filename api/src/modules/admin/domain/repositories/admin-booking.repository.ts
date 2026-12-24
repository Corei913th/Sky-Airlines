import type {
  AdminBookingDetail,
  AdminBookingRow,
  AdminBookingsQuery,
  AdminPage,
} from '@sky-airlines/contracts';

/** Reads every customer's bookings: only admin routes may use it. */
export abstract class AdminBookingRepository {
  /**
   * Lists bookings, in the order asked (newest first by default).
   *
   * @param query The page, an optional status, and `q` matched on the reference or the customer's e-mail.
   * @returns {Promise<AdminPage<AdminBookingRow>>} One page and the total that matches.
   */
  abstract list(query: AdminBookingsQuery): Promise<AdminPage<AdminBookingRow>>;

  /**
   * Finds any booking, with its amounts, payment attempts and notes.
   *
   * @param id The booking's identifier.
   * @returns {Promise<AdminBookingDetail | null>} The booking, or `null` when it does not exist.
   */
  abstract findById(id: string): Promise<AdminBookingDetail | null>;
}
