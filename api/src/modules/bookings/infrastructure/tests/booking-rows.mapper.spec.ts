import { BookingRowsMapper } from '../persistence/prisma/mappers/booking-rows.mapper';
import { newBooking } from './new-booking.fixture';

describe('BookingRowsMapper', () => {
  const mapper = new BookingRowsMapper();
  const rows = mapper.toRows('u1', newBooking);

  it('builds the booking row with the owner, the offer and the amounts', () => {
    expect(rows.booking).toMatchObject({
      userId: 'u1',
      requestedOfferId: 'off_0',
      duffelOfferId: 'off_1',
      currency: 'XAF',
      supplierCurrency: 'EUR',
      supplierTotalAmount: '100.00',
      customerTotalAmount: '72156',
      supplierTaxAmount: '0',
      supplierServiceAmount: '20.00',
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

  it('stores each seat on its traveller and flight, at the customer price', () => {
    expect(rows.services).toEqual([
      {
        bookingId: rows.booking.id,
        passengerId: rows.passengers[0].id,
        segmentId: rows.segments[0].id,
        type: 'SEAT',
        seatDesignator: '12A',
        duffelServiceId: 'ase_1',
        unitAmount: '14431',
        totalAmount: '14431',
        currency: 'XAF',
      },
    ]);
  });

  /**
   * What: two cabin bags covering two flights, given in reverse order.
   * Objective: quantity, amounts and every covered flight of our own are kept, on the right traveller.
   */
  it('stores a bag with its quantity and the booking flights it covers, in itinerary order', () => {
    const [slice] = newBooking.slices;
    const second = { ...slice.segments[0], id: 'seg_2' };
    const stored = mapper.toRows('u1', {
      ...newBooking,
      seats: [],
      slices: [{ ...slice, segments: [slice.segments[0], second] }],
      bags: [
        {
          serviceId: 'ase_bag',
          offerPassengerId: 'pas_1',
          segmentIds: ['seg_2', 'seg_1'],
          type: 'carry_on',
          maxWeightKg: 12,
          quantity: 2,
          supplierPrice: { amount: '30.00', currency: 'EUR' },
          price: { amount: '21647', currency: 'XAF' },
          total: { amount: '43294', currency: 'XAF' },
        },
      ],
    });
    const ids = stored.segments.map((s) => s.id);

    expect(stored.services).toEqual([
      {
        bookingId: stored.booking.id,
        passengerId: stored.passengers[0].id,
        segmentId: ids[0],
        type: 'BAGGAGE',
        baggageType: 'CABIN',
        name: '2 × 12 kg',
        quantity: 2,
        duffelServiceId: 'ase_bag',
        unitAmount: '21647',
        totalAmount: '43294',
        currency: 'XAF',
        metadata: { maxWeightKg: 12, segmentIds: ids },
      },
    ]);
  });

  it('gives every booking its own ids', () => {
    expect(mapper.toRows('u1', newBooking).booking.id).not.toBe(rows.booking.id);
  });
});
