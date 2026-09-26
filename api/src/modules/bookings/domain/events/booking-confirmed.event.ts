import type { BookingToConfirm } from '../booking';

/** A booking was confirmed with the supplier: its tickets exist. */
export class BookingConfirmed {
  constructor(
    readonly booking: BookingToConfirm,
    /** The airline's booking reference. */
    readonly reference: string,
  ) {}
}
