import { Prisma } from '@prisma/client';
import { BookingStatus } from '../../domain/booking';
import { BookingMapper } from '../persistence/prisma/mappers/booking.mapper';
import type { BookingRow } from '../persistence/prisma/mappers/booking.mapper';

const row = (currency = 'EUR', total = '110'): BookingRow =>
  ({
    id: 'b1',
    userId: 'u1',
    status: BookingStatus.PENDING,
    payments: [],
    bookingReference: null,
    duffelOfferId: 'off_1',
    expiresAt: new Date('2030-05-01T10:00:00Z'),
    currency,
    supplierCurrency: 'EUR',
    supplierTotalAmount: new Prisma.Decimal('100'),
    customerTotalAmount: new Prisma.Decimal(total),
    createdAt: new Date(0),
    cancelledAt: null,
    services: [],
    passengers: [
      {
        id: 'row_ada',
        duffelPassengerId: 'pas_1',
        firstName: 'Ada',
        lastName: 'Lovelace',
        dateOfBirth: new Date('1990-12-31T00:00:00Z'),
        gender: 'FEMALE',
        title: 'MS',
        email: 'secret@example.com',
        phone: '+33600000000',
      },
    ],
    slices: [
      {
        originCode: 'CDG',
        originName: 'Paris CDG',
        destinationCode: 'JFK',
        destinationName: 'JFK',
        departureAt: new Date('2030-06-15T09:00:00Z'),
        arrivalAt: new Date('2030-06-15T12:00:00Z'),
        durationMinutes: 480,
        segments: [
          {
            id: 'row_seg',
            originCode: 'CDG',
            originName: 'Paris CDG',
            destinationCode: 'JFK',
            destinationName: 'JFK',
            departureAt: new Date('2030-06-15T09:00:00Z'),
            arrivalAt: new Date('2030-06-15T12:00:00Z'),
            marketingCarrierCode: 'AF',
            marketingCarrierName: 'Air France',
            operatingCarrierCode: 'DL',
            operatingCarrierName: null,
            flightNumber: 'AF7',
            cabinClass: 'PREMIUM_ECONOMY',
            durationMinutes: 480,
          },
        ],
      },
      {
        originCode: 'JFK',
        originName: 'JFK',
        destinationCode: 'CDG',
        destinationName: 'Paris CDG',
        departureAt: new Date('2030-06-01T09:00:00Z'),
        arrivalAt: new Date('2030-06-01T12:00:00Z'),
        durationMinutes: 470,
        segments: [],
      },
    ],
  }) as unknown as BookingRow;

describe('BookingMapper', () => {
  const mapper = new BookingMapper();

  it('puts each seat on its flight, with the name of who sits there', () => {
    const booked = mapper.toDomain({
      ...row(),
      services: [
        { type: 'SEAT', segmentId: 'row_seg', passengerId: 'row_ada', seatDesignator: '12A' },
      ],
    } as unknown as BookingRow);

    expect(booked.slices[1].segments[0].seats).toEqual([
      { traveller: 'Ada Lovelace', designator: '12A' },
    ]);
  });

  it('says nothing about seats on a flight that has none', () => {
    expect(mapper.toDomain(row()).slices[1].segments[0]).not.toHaveProperty('seats');
  });

  const bagRow = (segmentIds: string[], passengerId = 'row_ada') => ({
    type: 'BAGGAGE',
    passengerId,
    baggageType: 'CABIN',
    quantity: 2,
    metadata: { maxWeightKg: null, segmentIds },
  });

  /**
   * What: a bag covering this flight without it being the row's own segment.
   * Objective: every covered flight shows the bag, with its owner.
   */
  it('puts each bag on every flight it covers', () => {
    const booked = mapper.toDomain({
      ...row(),
      services: [bagRow(['row_other', 'row_seg'])],
    } as unknown as BookingRow);

    expect(booked.slices[1].segments[0].bags).toEqual([
      { traveller: 'Ada Lovelace', type: 'carry_on', quantity: 2, maxWeightKg: null },
    ]);
  });

  /**
   * What: a bag of another flight.
   * Objective: a flight shows no bag it does not carry.
   */
  it('says nothing about bags on a flight that has none', () => {
    const booked = mapper.toDomain({
      ...row(),
      services: [bagRow(['row_other'])],
    } as unknown as BookingRow);

    expect(booked.slices[1].segments[0]).not.toHaveProperty('bags');
  });

  it('writes the amount with the number of decimals of its currency', () => {
    expect(mapper.toDomain(row('EUR', '110')).total).toEqual({ amount: '110.00', currency: 'EUR' });
    expect(mapper.toDomain(row('XAF', '152000')).total).toEqual({
      amount: '152000',
      currency: 'XAF',
    });
    expect(mapper.toDomain(row('JPY', '11000')).total.amount).toBe('11000');
    expect(mapper.toDomain(row('KWD', '10.5')).total.amount).toBe('10.500');
  });

  /**
   * What: every mix of payment and attempt states, including a late success after failures.
   * Objective: never tell a payer to pay again while money has left or may still leave.
   */
  it.each([
    ['NONE', []],
    ['NONE', [{ status: 'PENDING', attempts: [] }]],
    ['UNDER_WAY', [{ status: 'PENDING', attempts: ['FAILED', 'PENDING'] }]],
    ['UNDER_WAY', [{ status: 'PENDING', attempts: ['PROCESSING'] }]],
    ['UNDER_WAY', [{ status: 'PENDING', attempts: ['REQUIRES_ACTION'] }]],
    ['FAILED', [{ status: 'PENDING', attempts: ['FAILED', 'CANCELLED'] }]],
    ['PAID', [{ status: 'SUCCEEDED', attempts: ['FAILED', 'SUCCEEDED'] }]],
    ['PAID', [{ status: 'SUCCEEDED', attempts: ['PENDING'] }]],
  ])('reads the payment as %s from %j', (expected, payments) => {
    const rows = payments.map(({ status, attempts }) => ({
      status,
      attempts: attempts.map((attempt) => ({ status: attempt })),
    }));

    expect(mapper.toDomain({ ...row(), payments: rows } as BookingRow).payment).toBe(expected);
  });

  it('gives flight times back as the airport local time, unchanged', () => {
    const [outbound] = mapper.toDomain(row()).slices;

    expect(outbound.departingAt).toBe('2030-06-01T09:00:00');
  });

  it('orders the slices by departure', () => {
    expect(mapper.toDomain(row()).slices.map((s) => s.origin)).toEqual(['JFK', 'CDG']);
  });

  it('maps the cabin back to its supplier value', () => {
    const segment = mapper.toDomain(row()).slices[1].segments[0];

    expect(segment).toMatchObject({
      cabinClass: 'premium_economy',
      carrier: { code: 'AF', name: 'Air France' },
      operatedBy: { code: 'DL', name: '' },
    });
  });

  it("does not expose the contact details, the owner's id or the supplier amounts", () => {
    const booking = mapper.toDomain(row());
    const json = JSON.stringify(booking);

    expect(json).not.toContain('secret@example.com');
    expect(json).not.toContain('+33600000000');
    expect(booking).not.toHaveProperty('userId');
    expect(booking).not.toHaveProperty('supplierTotalAmount');
  });

  it('gives the date of birth back as the same calendar date', () => {
    expect(mapper.toDomain(row()).travellers[0].dateOfBirth).toBe('1990-12-31');
  });

  describe('toBookingToConfirm', () => {
    it("adds what the supplier order needs: the offer, the supplier's price in its own currency, the contact and the slots", () => {
      const booking = mapper.toBookingToConfirm({
        ...row('XAF', '72156'),
        services: [{ duffelServiceId: 'ase_1', quantity: 2 }],
      } as unknown as BookingRow);

      expect(booking).toMatchObject({
        offerId: 'off_1',
        services: [{ id: 'ase_1', quantity: 2 }],
        supplierTotal: { amount: '100.00', currency: 'EUR' },
        contact: { email: 'secret@example.com', phone: '+33600000000' },
        travellers: [{ firstName: 'Ada', offerPassengerId: 'pas_1' }],
        total: { amount: '72156', currency: 'XAF' },
      });
    });

    it('reads a supplier currency left empty as the booking currency', () => {
      const withoutSupplierCurrency = {
        ...row('XAF', '72156'),
        supplierCurrency: null,
        services: [],
      };

      expect(mapper.toBookingToConfirm(withoutSupplierCurrency).supplierTotal.currency).toBe('XAF');
    });
  });
});
