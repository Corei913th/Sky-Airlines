import type { FlightOrder } from '../../flights/domain/flight-order';
import type { Booking, BookingToConfirm, NewBooking } from './booking';

/** Persistence of bookings. Every method that takes a user id is scoped to that owner. */
export abstract class BookingRepository {
  /**
   * Stores a PENDING booking with its travellers and itinerary, in one transaction. A user holds at most one PENDING
   * booking per offer: asking again returns the existing one and stores nothing.
   *
   * @param userId The owner.
   * @param data The snapshot to store.
   * @returns {Promise<Booking>} The new booking, or the existing PENDING one for the same offer.
   */
  abstract create(userId: string, data: NewBooking): Promise<Booking>;

  /**
   * Finds one booking of a user.
   *
   * @param userId The owner.
   * @param id The booking's identifier.
   * @returns {Promise<Booking | null>} The booking, or `null` when it does not exist or belongs to someone else.
   */
  abstract findOne(userId: string, id: string): Promise<Booking | null>;

  /**
   * Cancels a booking that is still PENDING.
   *
   * @param userId The owner.
   * @param id The booking's identifier.
   * @returns {Promise<boolean>} `false`, with nothing changed, when it is not the user's or is no longer PENDING.
   */
  abstract cancel(userId: string, id: string): Promise<boolean>;

  /**
   * Takes a PENDING booking to place its supplier order: it becomes CONFIRMING, so no other caller can take it,
   * and neither the cancellation nor the expiry can touch it any more. Not scoped to a user: a payment triggers it.
   *
   * @param id The booking's identifier.
   * @returns {Promise<BookingToConfirm | null>} The booking, or `null`, with nothing changed, when it is unknown or no longer PENDING.
   */
  abstract claimForOrder(id: string): Promise<BookingToConfirm | null>;

  /**
   * Records the supplier's order: the CONFIRMING booking becomes CONFIRMED. No-op for any other booking.
   *
   * @param id The booking's identifier.
   * @param order The supplier's order.
   */
  abstract confirm(id: string, order: FlightOrder): Promise<void>;

  /**
   * Gives up a CONFIRMING booking whose supplier order was refused: it becomes FAILED. No-op for any other booking.
   *
   * @param id The booking's identifier.
   */
  abstract fail(id: string): Promise<void>;

  /**
   * Marks EXPIRED every PENDING booking whose offer has expired.
   *
   * @param now The current time.
   * @returns {Promise<number>} How many bookings were expired.
   */
  abstract expirePending(now: Date): Promise<number>;
}
