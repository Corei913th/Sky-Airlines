import { FlightOrderMapper } from '../mappers/flight-order.mapper';
import { bookingToConfirm } from './booking-to-confirm.fixture';

describe('FlightOrderMapper', () => {
  const order = new FlightOrderMapper().toNewOrder(bookingToConfirm);

  it("pays the supplier's price for the offer, and keeps the booking's id to find the order again", () => {
    expect(order).toMatchObject({
      bookingId: 'b1',
      offerId: 'off_1',
      total: { amount: '100.00', currency: 'EUR' },
    });
  });

  it('asks for the seats of the booking', () => {
    expect(order.services).toEqual([{ id: 'ase_1', quantity: 1 }]);
  });

  it('puts the infant on the first adult, and nobody else', () => {
    expect(order.passengers.map((p) => [p.offerPassengerId, p.infantOfferPassengerId])).toEqual([
      ['pas_1', 'pas_3'],
      ['pas_2', undefined],
      ['pas_3', undefined],
    ]);
  });

  it('gives every passenger the contact of the booking', () => {
    expect(new Set(order.passengers.map((p) => `${p.email} ${p.phone}`))).toEqual(
      new Set(['ada@example.com +237677123456']),
    );
  });
});
