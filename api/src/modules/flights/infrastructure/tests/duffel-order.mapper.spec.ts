import type { NewFlightOrder } from '../../domain/flight-order';
import { toDuffelOrder } from '../duffel/duffel-order.mapper';

const order: NewFlightOrder = {
  bookingId: 'b1',
  offerId: 'off_1',
  total: { amount: '100.00', currency: 'EUR' },
  passengers: [
    {
      offerPassengerId: 'pas_1',
      infantOfferPassengerId: 'pas_2',
      firstName: 'Ada',
      lastName: 'Lovelace',
      dateOfBirth: '1990-12-31',
      gender: 'FEMALE',
      title: 'MS',
      email: 'ada@example.com',
      phone: '+237677123456',
    },
  ],
};

describe('toDuffelOrder', () => {
  it("pays the offer's total from the Duffel balance, and tags the order with the booking", () => {
    expect(toDuffelOrder(order)).toMatchObject({
      type: 'instant',
      selected_offers: ['off_1'],
      payments: [{ type: 'balance', amount: '100.00', currency: 'EUR' }],
      metadata: { booking_id: 'b1' },
    });
  });

  it("gives each passenger Duffel's spelling of title and gender, and their slot", () => {
    expect(toDuffelOrder(order).passengers[0]).toEqual({
      id: 'pas_1',
      infant_passenger_id: 'pas_2',
      title: 'ms',
      gender: 'f',
      given_name: 'Ada',
      family_name: 'Lovelace',
      born_on: '1990-12-31',
      email: 'ada@example.com',
      phone_number: '+237677123456',
    });
  });
});
