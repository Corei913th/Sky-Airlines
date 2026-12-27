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
   * Keeps a quote, in place of any earlier one.
   *
   * @param bookingId The booking's identifier.
   * @param quote What the supplier offers.
   */
  abstract saveQuote(bookingId: string, quote: FlightCancellation): Promise<void>;

  /**
   * Takes the right to confirm a quote, atomically. A claim left behind by a crash expires after five minutes.
   *
   * @param bookingId The booking's identifier.
   * @param quoteId The quote about to be confirmed.
   * @returns {Promise<boolean>} `false` when someone else holds it, or the quote is no longer pending.
   */
  abstract claim(bookingId: string, quoteId: string): Promise<boolean>;

  /**
   * Gives the claim back after a failed confirmation, so that it can be tried again.
   *
   * @param bookingId The booking's identifier.
   */
  abstract release(bookingId: string): Promise<void>;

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
