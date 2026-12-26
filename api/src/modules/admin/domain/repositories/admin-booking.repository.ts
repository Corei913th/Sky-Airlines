import type {
  AdminDestination,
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
   * @param query The page, an optional status, `q` matched on the reference or the customer's e-mail, and the
   * first leg's departure days (`from`, `to`, included) and `destination`.
   * @returns {Promise<AdminPage<AdminBookingRow>>} One page and the total that matches.
   */
  abstract list(query: AdminBookingsQuery): Promise<AdminPage<AdminBookingRow>>;

  /**
   * Lists the airports the bookings fly to.
   *
   * @returns {Promise<AdminDestination[]>} Each first leg's destination once, by name.
   */
  abstract destinations(): Promise<AdminDestination[]>;

  /**
   * Finds any booking, with its amounts, payment attempts and notes.
   *
   * @param id The booking's identifier.
   * @returns {Promise<AdminBookingDetail | null>} The booking, or `null` when it does not exist.
   */
  abstract findById(id: string): Promise<AdminBookingDetail | null>;
}
