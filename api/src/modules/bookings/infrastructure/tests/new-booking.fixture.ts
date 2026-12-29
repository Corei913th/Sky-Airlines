import type { NewBooking } from '../../domain/booking';

export const newBooking: NewBooking = {
  requestedOfferId: 'off_0',
  offerId: 'off_1',
  expiresAt: new Date('2030-05-01T10:00:00Z'),
  supplierBase: { amount: '80.00', currency: 'EUR' },
  supplierTax: null,
  supplierTotal: { amount: '100.00', currency: 'EUR' },
  platformFee: { amount: '6560', currency: 'XAF' },
  customerTotal: { amount: '72156', currency: 'XAF' },
  contact: { email: 'ada@example.com', phone: '+237677123456' },
  travellers: [
    {
      firstName: 'Ada',
      lastName: 'Lovelace',
      dateOfBirth: '1990-12-31',
      gender: 'FEMALE',
      title: 'MS',
      offerPassengerId: 'pas_1',
      profileId: 'p1',
    },
  ],
  supplierServices: { amount: '20.00', currency: 'EUR' },
  seats: [
    {
      serviceId: 'ase_1',
      segmentId: 'seg_1',
      offerPassengerId: 'pas_1',
      designator: '12A',
      supplierPrice: { amount: '20.00', currency: 'EUR' },
      price: { amount: '14431', currency: 'XAF' },
    },
  ],
  bags: [],
  slices: [
    {
      origin: 'DLA',
      originName: 'Douala',
      destination: 'CDG',
      destinationName: 'Paris CDG',
      departingAt: '2030-06-01T10:05:00',
      arrivingAt: '2030-06-01T20:10:00',
      durationMinutes: 485,
      segments: [
        {
          id: 'seg_1',
          origin: 'DLA',
          originName: 'Douala',
          destination: 'CDG',
          destinationName: 'Paris CDG',
          departingAt: '2030-06-01T10:05:00',
          arrivingAt: '2030-06-01T20:10:00',
          carrier: { code: 'AF', name: 'Air France' },
          operatedBy: { code: 'AF', name: 'Air France' },
          flightNumber: 'AF947',
          aircraft: null,
          cabinClass: 'business',
          durationMinutes: 485,
        },
      ],
    },
  ],
};
