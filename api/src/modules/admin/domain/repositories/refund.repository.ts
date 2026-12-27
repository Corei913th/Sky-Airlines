import type {
  AdminBookingMoney,
  AdminPage,
  AdminRefundRow,
  AdminRefundsQuery,
  RecordRefundDto,
} from '@sky-airlines/contracts';

export const RefundOutcome = {
  RECORDED: 'RECORDED',
  /** More than what is left to refund, or nothing was paid. */
  TOO_MUCH: 'TOO_MUCH',
  /** This reference is already recorded. */
  DUPLICATE: 'DUPLICATE',
} as const;
export type RefundOutcome = (typeof RefundOutcome)[keyof typeof RefundOutcome];

/** Refunds staff made with the payment provider: only admin routes may use it. */
export abstract class RefundRepository {
  /**
   * Lists the bookings that were cancelled, refunded, or are paid without a ticket.
   *
   * @param query Page and search on the reference or the e-mail.
   * @returns {Promise<AdminPage<AdminRefundRow>>} Those still holding money first.
   */
  abstract list(query: AdminRefundsQuery): Promise<AdminPage<AdminRefundRow>>;

  /**
   * Reads what was refunded on a booking and what is left.
   *
   * @param bookingId The booking's identifier.
   * @returns {Promise<Omit<AdminBookingMoney, 'cancellation'>>} Zero `refundable` when nothing was paid.
   */
  abstract of(bookingId: string): Promise<Omit<AdminBookingMoney, 'cancellation'>>;

  /**
   * Records a refund, atomically: the total can never exceed what was paid.
   *
   * @param bookingId The booking's identifier.
   * @param authorId Who records it.
   * @param dto The amount and the provider's reference.
   * @returns {Promise<RefundOutcome>} Anything but `RECORDED` changes nothing.
   */
  abstract record(
    bookingId: string,
    authorId: string,
    dto: RecordRefundDto,
  ): Promise<RefundOutcome>;
}
