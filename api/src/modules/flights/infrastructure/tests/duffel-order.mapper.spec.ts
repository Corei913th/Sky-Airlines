import type { Order } from '@duffel/api/types';
import type { NewFlightOrder } from '../../domain/flight-order';
import { toDuffelOrder, toOrderSegmentExtras } from '../duffel/duffel-order.mapper';

const order: NewFlightOrder = {
  bookingId: 'b1',
  offerId: 'off_1',
  total: { amount: '100.00', currency: 'EUR' },
  services: [],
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

  /**
   * What: a seat and two bags of one service.
   * Objective: the airline is ordered exactly the quantities paid, not one of each.
   */
  it('orders each service with the flight, in the quantity paid', () => {
    const services = [
      { id: 'ase_1', quantity: 1 },
      { id: 'ase_2', quantity: 2 },
    ];

    expect(toDuffelOrder({ ...order, services }).services).toEqual(services);
  });

  it('says nothing about services when there is no seat or bag', () => {
    expect(toDuffelOrder(order)).not.toHaveProperty('services');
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

const orderSegment = (overrides: Partial<Order['slices'][number]['segments'][number]> = {}) => ({
  origin_terminal: '2',
  destination_terminal: '4',
  passengers: [
    {
      baggages: [
        { type: 'carry_on', quantity: 1 },
        { type: 'checked', quantity: 0 },
      ],
    },
  ],
  ...overrides,
});

describe('toOrderSegmentExtras', () => {
  it('flattens every segment of every slice, in order, with its terminals and the first passenger’s baggage', () => {
    const order = {
      slices: [
        { segments: [orderSegment({ origin_terminal: 'A' })] },
        {
          segments: [
            orderSegment({ origin_terminal: 'B' }),
            orderSegment({ origin_terminal: 'C' }),
          ],
        },
      ],
    } as unknown as Order;

    expect(toOrderSegmentExtras(order)).toEqual([
      {
        originTerminal: 'A',
        destinationTerminal: '4',
        baggages: [
          { type: 'carry_on', quantity: 1 },
          { type: 'checked', quantity: 0 },
        ],
      },
      expect.objectContaining({ originTerminal: 'B' }),
      expect.objectContaining({ originTerminal: 'C' }),
    ]);
  });

  it('gives null for a terminal Duffel does not know, and no baggage for a segment with no passenger', () => {
    const order = {
      slices: [
        {
          segments: [
            orderSegment({ origin_terminal: '', destination_terminal: '', passengers: [] }),
          ],
        },
      ],
    } as unknown as Order;

    expect(toOrderSegmentExtras(order)).toEqual([
      { originTerminal: null, destinationTerminal: null, baggages: [] },
    ]);
  });
});
