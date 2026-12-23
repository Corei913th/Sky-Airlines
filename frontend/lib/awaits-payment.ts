import type { Booking } from '@sky-airlines/contracts';

/** Still to be paid: no money has left, or is leaving. */
export const awaitsPayment = ({ status, payment }: Booking) =>
  status === 'PENDING' && (payment === 'NONE' || payment === 'FAILED');
