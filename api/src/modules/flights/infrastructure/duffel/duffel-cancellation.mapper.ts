import type { DuffelResponse, OrderCancellation } from '@duffel/api/types';
import { RefundDestination } from '@sky-airlines/contracts';
import type { FlightCancellation } from '../../domain/flight-cancellation';

const DESTINATIONS: Record<OrderCancellation['refund_to'], RefundDestination> = {
  card: RefundDestination.ORIGINAL_PAYMENT_METHOD,
  balance: RefundDestination.BALANCE,
  arc_bsp_cash: RefundDestination.BALANCE,
  voucher: RefundDestination.VOUCHER,
  airline_credits: RefundDestination.AIRLINE_CREDIT,
  awaiting_payment: RefundDestination.AWAITING_PAYMENT,
};

export const toCancellation = ({
  data,
}: DuffelResponse<OrderCancellation>): FlightCancellation => ({
  id: data.id,
  refund:
    data.refund_amount && data.refund_currency
      ? { amount: data.refund_amount, currency: data.refund_currency }
      : null,
  refundTo: DESTINATIONS[data.refund_to],
  confirmedAt: data.confirmed_at ? new Date(data.confirmed_at) : null,
});
