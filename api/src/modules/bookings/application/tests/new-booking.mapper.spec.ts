import type { OfferDetail } from '../../../flights/domain/offer-detail';
import { NewBookingMapper } from '../mappers/new-booking.mapper';

const offer: OfferDetail = {
  id: 'off_1',
  owner: { code: 'AF', name: 'Air France' },
  expiresAt: '2030-05-01T10:00:00Z',
  supplierTotal: { amount: '100.00', currency: 'EUR' },
  base: { amount: '80.00', currency: 'EUR' },
  tax: { amount: '20.00', currency: 'EUR' },
  passengers: [{ id: 'pas_1', type: 'adult', age: null }],
  identityDocumentsRequired: false,
  slices: [],
};
const traveller = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: '1990-12-31',
  gender: 'FEMALE',
  title: 'MS',
  profileId: 'p1',
} as const;
const contact = { email: 'ada@example.com', phone: '+237677123456' };

describe('NewBookingMapper', () => {
  const mapper = new NewBookingMapper();
  const price = {
    total: { amount: '72156', currency: 'XAF' },
    fee: { amount: '6560', currency: 'XAF' },
    supplierTotal: { amount: '100.00', currency: 'EUR' },
    supplierServices: { amount: '0.00', currency: 'EUR' },
  };
  const booking = mapper.toNewBooking(
    'off_chosen',
    offer,
    price,
    contact,
    [{ slot: offer.passengers[0], traveller }],
    [],
    [],
  );

  it('freezes the offer: identifier, expiry, itinerary and the supplier amounts', () => {
    expect(booking).toMatchObject({
      requestedOfferId: 'off_chosen',
      offerId: 'off_1',
      expiresAt: new Date('2030-05-01T10:00:00Z'),
      supplierBase: offer.base,
      supplierTax: offer.tax,
      supplierTotal: offer.supplierTotal,
      slices: offer.slices,
    });
  });

  it('keeps the price the customer pays and the fee apart from the supplier price', () => {
    expect(booking.customerTotal).toEqual(price.total);
    expect(booking.platformFee).toEqual(price.fee);
    expect(booking.customerTotal).not.toEqual(booking.supplierTotal);
  });

  it('keeps the contact', () => {
    expect(booking.contact).toEqual(contact);
  });

  it('gives each traveller the offer passenger slot they fill, and keeps their profile', () => {
    expect(booking.travellers).toEqual([{ ...traveller, offerPassengerId: 'pas_1' }]);
  });
});
