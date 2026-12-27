import type { AdminCancellation } from '@sky-airlines/contracts';

/** A booking's quote or cancellation: only admin routes may use it. */
export abstract class CancellationReader {
  /**
   * Finds the latest quote or cancellation of a booking.
   *
   * @param bookingId The booking's identifier.
   * @returns {Promise<AdminCancellation | null>} `null` when none was ever asked.
   */
  abstract read(bookingId: string): Promise<AdminCancellation | null>;
}
