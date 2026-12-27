import type { AdminCancellation } from '@sky-airlines/contracts';
import type { FlightCancellation } from '../../../flights/domain/flight-cancellation';

/** Cancellations of confirmed bookings: only admin routes may use it. */
export abstract class CancellationRepository {
  /**
   * Reads the supplier's order of a booking that can be cancelled.
   *
   * @param bookingId The booking's identifier.
   * @returns {Promise<string | null>} The order, or `null` when the booking is not confirmed.
   */
  abstract orderOf(bookingId: string): Promise<string | null>;

  /**
   * Finds the latest quote or cancellation of a booking.
   *
   * @param bookingId The booking's identifier.
   * @returns {Promise<AdminCancellation | null>} `null` when none was ever asked.
   */
  abstract find(bookingId: string): Promise<AdminCancellation | null>;

  /**
   * Keeps a quote, in place of any earlier one.
   *
   * @param bookingId The booking's identifier.
   * @param quote What the supplier offers.
   */
  abstract saveQuote(bookingId: string, quote: FlightCancellation): Promise<void>;

  /**
   * Marks the quote confirmed and the booking cancelled, atomically; no-op when already done.
   *
   * @param bookingId The booking's identifier.
   * @param confirmed The cancellation the supplier confirmed.
   * @param authorId Who cancelled, for the journal.
   */
  abstract complete(
    bookingId: string,
    confirmed: FlightCancellation,
    authorId: string,
  ): Promise<void>;
}
