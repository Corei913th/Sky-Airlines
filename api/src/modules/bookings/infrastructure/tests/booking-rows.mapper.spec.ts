import { BookingRowsMapper } from '../persistence/prisma/mappers/booking-rows.mapper';
import { newBooking } from './new-booking.fixture';

describe('BookingRowsMapper', () => {
  const mapper = new BookingRowsMapper();
  const rows = mapper.toRows('u1', newBooking);

  it('builds the booking row with the owner, the offer and the amounts', () => {
    expect(rows.booking).toMatchObject({
      userId: 'u1',
      duffelOfferId: 'off_1',
      currency: 'XAF',
      supplierCurrency: 'EUR',
      supplierTotalAmount: '100.00',
      customerTotalAmount: '72156',
      supplierTaxAmount: '0',
      supplierServiceAmount: '0',
    });
  });

  it('stores the platform fee as computed, in the customer currency', () => {
    expect(rows.booking.platformFeeAmount).toBe('6560');
  });

  it('keeps the passenger slot, the profile and the contact with each traveller', () => {
    expect(rows.passengers).toEqual([
      expect.objectContaining({
        bookingId: rows.booking.id,
        duffelPassengerId: 'pas_1',
        passengerProfileId: 'p1',
        email: 'ada@example.com',
        phone: '+237677123456',
        dateOfBirth: new Date('1990-12-31T00:00:00Z'),
      }),
    ]);
  });

  it('links each segment to its slice, and each slice to the booking', () => {
    expect(rows.slices[0]).toMatchObject({ bookingId: rows.booking.id });
    expect(rows.segments[0].sliceId).toBe(rows.slices[0].id);
  });

  it('stores flight times as the airport local time, and the cabin as the database value', () => {
    expect(rows.slices[0].departureAt).toEqual(new Date('2030-06-01T10:05:00Z'));
    expect(rows.segments[0]).toMatchObject({ cabinClass: 'BUSINESS', flightNumber: 'AF947' });
  });

  it('gives every booking its own ids', () => {
    expect(mapper.toRows('u1', newBooking).booking.id).not.toBe(rows.booking.id);
  });
});
