import type { OrderSegmentExtras } from '../../../flights/domain/flight-order';
import type { BookingToConfirm } from '../booking';

/** A booking was confirmed with the supplier: its tickets exist. */
export class BookingConfirmed {
  constructor(
    readonly booking: BookingToConfirm,
    /** The airline's booking reference. */
    readonly reference: string,
    /** Terminal and included baggage, known only from the order: not persisted, only for the confirmation mail. */
    readonly segments: OrderSegmentExtras[],
  ) {}
}
