import type { FlightOrder } from '../../flights/domain/flight-order';
import type { DueReminder, ReminderStage } from './booking-reminder';
import type { Booking, BookingToConfirm, ConfirmingBooking, NewBooking } from './booking';

/** Persistence of bookings. Every method that takes a user id is scoped to that owner. */
export abstract class BookingRepository {
  /**
   * Stores a PENDING booking with its travellers and itinerary, in one transaction. A user holds at most one PENDING
   * booking per offer: an unpaid one is cancelled and replaced; one that is paid or being paid is returned instead.
   *
   * @param userId The owner.
   * @param data The snapshot to store.
   * @returns {Promise<Booking>} The new booking, or the PENDING one of this offer that is paid or being paid.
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
   * Lists a user's bookings, newest first.
   *
   * @param userId The owner.
   * @param limit How many at most.
   * @returns {Promise<Booking[]>} Only the owner's bookings.
   */
  abstract findAllByUser(userId: string, limit: number): Promise<Booking[]>;

  /**
   * Cancels a booking that is still PENDING, with nothing paid or being paid.
   *
   * @param userId The owner.
   * @param id The booking's identifier.
   * @returns {Promise<boolean>} `false`, with nothing changed, when it is not the user's, is no longer PENDING, or money is on its way.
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
   * Lists the bookings left CONFIRMING: their order's outcome is not known.
   *
   * @param from Only those taken at this time or later.
   * @param before Only those taken before this time.
   * @returns {Promise<ConfirmingBooking[]>} Every one of them, whoever owns it.
   */
  abstract findConfirming(from: Date, before: Date): Promise<ConfirmingBooking[]>;

  /**
   * Records the supplier's order: the CONFIRMING booking becomes CONFIRMED. No-op for any other booking.
   *
   * @param id The booking's identifier.
   * @param order The supplier's order.
   * @returns {Promise<boolean>} `true` only for the call that confirmed it: that caller announces it.
   */
  abstract confirm(id: string, order: Pick<FlightOrder, 'id' | 'reference'>): Promise<boolean>;

  /**
   * Gives up a CONFIRMING booking whose supplier order was refused: it becomes FAILED. No-op for any other booking.
   *
   * @param id The booking's identifier.
   */
  abstract fail(id: string): Promise<void>;

  /**
   * Marks EXPIRED every PENDING booking whose offer has expired, unless it is paid or being paid.
   *
   * @param now The current time.
   * @returns {Promise<number>} How many bookings were expired.
   */
  abstract expirePending(now: Date): Promise<number>;

  /**
   * Claims, atomically, every CONFIRMED booking's slice departing in `[from, to)` that has not yet had this
   * stage's reminder: a slice this call returns will never be returned again for the same stage.
   *
   * @param stage Which reminder (`H48`, `H3`, ...).
   * @param from Start of the departure window, inclusive.
   * @param to End of the departure window, exclusive.
   * @returns {Promise<DueReminder[]>} One entry per slice just claimed.
   */
  abstract dueForReminder(stage: ReminderStage, from: Date, to: Date): Promise<DueReminder[]>;
}
