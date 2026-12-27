import type { RefundDestination } from '@sky-airlines/contracts';
import type { Money } from '@/modules/shared/money/money';

/** The supplier's offer to cancel an order, and whether it was taken. */
export interface FlightCancellation {
  id: string;
  refund: Money | null;
  refundTo: RefundDestination;
  confirmedAt: Date | null;
}
