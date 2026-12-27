import type { AdminBookingDetail } from '@sky-airlines/contracts';

/** One booking of any customer: only admin routes may use it. */
export abstract class BookingDetailReader {
  /**
   * Finds any booking, with its amounts, payment attempts and notes.
   *
   * @param id The booking's identifier.
   * @returns {Promise<AdminBookingDetail | null>} The booking, or `null` when it does not exist.
   */
  abstract read(id: string): Promise<AdminBookingDetail | null>;
}
