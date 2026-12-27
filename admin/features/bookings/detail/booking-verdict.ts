import { type AdminBookingDetail, BookingPayment, BookingStatus } from '@sky-airlines/contracts';
import type { Tone } from '@/components/status-tone';

type Verdict = {
  key:
    | 'settled'
    | 'unpaidConfirmed'
    | 'ordering'
    | 'refundDue'
    | 'refunded'
    | 'handled'
    | 'paidWaiting'
    | 'paying'
    | 'awaitingPayment'
    | 'closed';
  tone: Tone;
  /** Someone has to do something: the page sends them to the to-handle list. */
  actionable?: boolean;
};

/** What a member of staff must understand first: is this booking fine, waiting, or a problem? */
export function bookingVerdict(booking: AdminBookingDetail): Verdict {
  const { status, payment, notes, refunded, paid: received } = booking;
  const paid = payment === BookingPayment.PAID;
  if (status === BookingStatus.CONFIRMED) {
    return paid ? { key: 'settled', tone: 'success' } : { key: 'unpaidConfirmed', tone: 'warning' };
  }
  if (status === BookingStatus.CONFIRMING)
    return { key: 'ordering', tone: 'warning', actionable: paid };
  if (paid && status === BookingStatus.PENDING) return { key: 'paidWaiting', tone: 'warning' };
  if (paid) {
    // A partial refund leaves the case open: money is still held.
    if (Number(refunded.amount) >= Number(received.amount))
      return { key: 'refunded', tone: 'neutral' };
    return notes.length > 0
      ? { key: 'handled', tone: 'neutral' }
      : { key: 'refundDue', tone: 'danger', actionable: true };
  }
  if (status !== BookingStatus.PENDING) return { key: 'closed', tone: 'neutral' };
  return payment === BookingPayment.UNDER_WAY
    ? { key: 'paying', tone: 'warning' }
    : { key: 'awaitingPayment', tone: 'neutral' };
}
