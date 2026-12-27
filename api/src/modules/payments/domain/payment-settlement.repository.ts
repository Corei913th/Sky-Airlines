import type { AttemptToSettle } from './payment-attempt';
import { type GatewayEvent, GatewayOutcome } from './payment-gateway';

/** What recording an event did: a gateway outcome, or one of two cases only our records can tell. */
export const Settlement = {
  ...GatewayOutcome,
  DUPLICATE: 'duplicate',
  PAID_TWICE: 'paid_twice',
} as const;
export type Settlement = (typeof Settlement)[keyof typeof Settlement];

/** Persistence of what the gateway reports: webhook events and the outcome of the attempts. Not scoped to a user. */
export abstract class PaymentSettlementRepository {
  /**
   * Finds the attempt a webhook is about.
   *
   * @param references The references the event carries: the attempt is the one whose reference, or the gateway's own reference for it, is among them.
   * @returns {Promise<AttemptToSettle | null>} The attempt, or `null` when it is unknown.
   */
  abstract findAttempt(references: string[]): Promise<AttemptToSettle | null>;

  /**
   * Records a webhook event and applies it, in one transaction: an event delivered twice, or two at the same time, is applied once.
   * A success also settles the payment; a failure ends the attempt if it is still under way. A success after a failure still counts.
   *
   * @param event The event, whose outcome is what to apply.
   * @param attempt The attempt it is about.
   * @returns {Promise<Settlement>} What was applied, `'duplicate'` when the event was already
   * recorded, `'ignored'` when it changed nothing (including a success for an attempt already settled), and `'paid_twice'`
   * when another attempt had already paid: that money is owed back.
   */
  abstract apply(event: GatewayEvent, attempt: AttemptToSettle): Promise<Settlement>;

  /**
   * Finds the payment of a booking that is still under way.
   *
   * @param bookingId The booking's identifier.
   * @returns {Promise<string | null>} The provider's reference of the attempt under way, or `null` when there is none.
   */
  abstract findLiveProviderReference(bookingId: string): Promise<string | null>;

  /**
   * Ends the attempts the provider never gave a reference for: the payer got no page and no prompt, and nothing else can settle them.
   *
   * @param startedBefore Only the attempts started before this time.
   */
  abstract failUnstarted(startedBefore: Date): Promise<void>;

  /**
   * Ends a card attempt the provider says it does not know: a page nobody used. No-op for mobile money, or a recent or settled
   * attempt; a success reported later still counts.
   *
   * @param providerReference The provider's reference of the attempt.
   * @param startedBefore Only an attempt started before this time.
   */
  abstract failForgotten(providerReference: string, startedBefore: Date): Promise<void>;

  /**
   * Lists the payments the provider has been asked about but has not reported on for a while: attempts still under way, started before a time.
   *
   * @param startedBefore Only the attempts started before this time.
   * @param limit At most this many, oldest first.
   * @returns {Promise<string[]>} The provider's reference of each attempt.
   */
  abstract findStaleProviderReferences(startedBefore: Date, limit: number): Promise<string[]>;

  /**
   * Lists the bookings that are paid but were not confirmed, oldest payment first. Recent payments are left out: their confirmation
   * is under way.
   *
   * @param settledBefore Only the payments settled before this time.
   * @returns {Promise<string[]>} At most 50 booking identifiers.
   */
  abstract findPaidBookingIds(settledBefore: Date): Promise<string[]>;
}
