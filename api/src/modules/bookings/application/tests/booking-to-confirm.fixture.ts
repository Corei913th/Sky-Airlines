import type { BookingToConfirm } from '../../domain/booking';
import { BookingStatus } from '../../domain/booking';
import { newBooking } from '../../infrastructure/tests/new-booking.fixture';

// Two adults and an infant, flying on 2030-06-01.
export const bookingToConfirm: BookingToConfirm = {
  id: 'b1',
  status: BookingStatus.CONFIRMING,
  payment: 'PAID',
  reference: null,
  expiresAt: null,
  total: { amount: '72156', currency: 'XAF' },
  mobileMoneyMax: null,
  supplierTotal: { amount: '100.00', currency: 'EUR' },
  offerId: 'off_1',
  services: [{ id: 'ase_1', quantity: 1 }],
  contact: { email: 'ada@example.com', phone: '+237677123456' },
  travellers: [
    {
      firstName: 'Ada',
      lastName: 'Lovelace',
      dateOfBirth: '1990-12-31',
      gender: 'FEMALE',
      title: 'MS',
      offerPassengerId: 'pas_1',
    },
    {
      firstName: 'Ben',
      lastName: 'Lovelace',
      dateOfBirth: '1985-03-04',
      gender: 'MALE',
      title: 'MR',
      offerPassengerId: 'pas_2',
    },
    {
      firstName: 'Cleo',
      lastName: 'Lovelace',
      dateOfBirth: '2029-08-01',
      gender: 'FEMALE',
      title: 'MISS',
      offerPassengerId: 'pas_3',
    },
  ],
  slices: newBooking.slices,
  createdAt: new Date(0),
  cancelledAt: null,
};
