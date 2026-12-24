import { BookingPayment, BookingStatus, type Booking } from '@sky-airlines/contracts';

/** Still to be paid: no money has left, or is leaving. */
export const awaitsPayment = ({ status, payment }: Booking) =>
  status === BookingStatus.PENDING &&
  (payment === BookingPayment.NONE || payment === BookingPayment.FAILED);
