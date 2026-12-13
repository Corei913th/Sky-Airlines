import type { Money } from '../../flights/domain/flight-offer';
import type { GatewayPayment } from './payment-gateway';
import type { PayMethod, StartedAttempt } from './payment-attempt';

/** Persistence of what a payer does: the payment of a booking, and the attempts to pay it. */
export abstract class PaymentRepository {
  /**
   * Starts an attempt to pay a booking, creating its payment on the first one. A payment has at most one attempt under
   * way: asking again, even simultaneously, starts nothing and returns that one.
   *
   * @param bookingId The booking to pay.
   * @param amount What the payer owes.
   * @param method How the payer pays.
   * @returns {Promise<StartedAttempt | null>} The attempt (with the method it was started with, which may not be the one asked), or `null`
   * when the booking is already paid.
   */
  abstract startAttempt(
    bookingId: string,
    amount: Money,
    method: PayMethod,
  ): Promise<StartedAttempt | null>;

  /**
   * Keeps what the gateway answered on the attempt, so that asking again gives the same page back.
   *
   * @param attemptId The attempt's identifier.
   * @param payment The gateway's payment.
   */
  abstract recordInitialization(attemptId: string, payment: GatewayPayment): Promise<void>;

  /**
   * Gives up an attempt that is still under way, freeing the payment for a new one. No-op for any other attempt.
   *
   * @param attemptId The attempt's identifier.
   * @param message Why it failed.
   */
  abstract failAttempt(attemptId: string, message: string): Promise<void>;
}
