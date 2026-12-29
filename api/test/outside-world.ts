import type {
  MobileMoneyPayer,
  StartedGatewayPayment,
} from '@/modules/payments/domain/payment-gateway';
import type { FlightSupplier } from '@/modules/flights/domain/flight-supplier';
import type { PaymentGateway } from '@/modules/payments/domain/payment-gateway';

// What the journey cannot reach for real: the airline, the payment provider and the mailbox.
const run = Date.now();
export const OFFER_ID = `off_journey${run}`;
export const SEAT_ID = `ase_journey${run}`;
export const BAG_ID = `ase_bag${run}`;
const eur = (amount: string) => ({ amount, currency: 'EUR' });

const offer = {
  id: OFFER_ID,
  owner: { code: 'ZZ', name: 'Duffel Airways' },
  expiresAt: new Date(run + 3_600_000).toISOString(),
  supplierTotal: eur('100.00'),
  base: eur('80.00'),
  tax: eur('20.00'),
  passengers: [{ id: 'pas_1', type: 'adult' as const, age: null }],
  identityDocumentsRequired: false,
  slices: [
    {
      origin: 'DLA',
      originName: 'Douala',
      destination: 'CDG',
      destinationName: 'Paris CDG',
      departingAt: '2030-06-01T10:05:00',
      arrivingAt: '2030-06-01T18:10:00',
      durationMinutes: 485,
      segments: [
        {
          id: 'seg_1',
          origin: 'DLA',
          originName: 'Douala',
          destination: 'CDG',
          destinationName: 'Paris CDG',
          departingAt: '2030-06-01T10:05:00',
          arrivingAt: '2030-06-01T18:10:00',
          carrier: { code: 'ZZ', name: 'Duffel Airways' },
          operatedBy: { code: 'ZZ', name: 'Duffel Airways' },
          flightNumber: 'ZZ947',
          aircraft: null,
          cabinClass: 'economy' as const,
          durationMinutes: 485,
        },
      ],
    },
  ],
};

const seat = {
  type: 'seat' as const,
  designator: '12A',
  options: [{ serviceId: SEAT_ID, passengerId: 'pas_1', price: eur('20.00') }],
};

const bag = {
  serviceId: BAG_ID,
  passengerId: 'pas_1',
  segmentIds: ['seg_1'],
  type: 'checked' as const,
  maxWeightKg: 23,
  maxQuantity: 2,
  price: eur('30.00'),
};

export const supplier: jest.Mocked<FlightSupplier> = {
  search: jest.fn().mockResolvedValue([offer]),
  getOffer: jest.fn().mockResolvedValue(offer),
  getSeatMaps: jest.fn().mockResolvedValue([
    {
      segmentId: 'seg_1',
      cabins: [{ rows: [{ sections: [[seat]] }] }],
    },
  ]),
  getBaggage: jest.fn().mockResolvedValue({ included: [], options: [bag] }),
  findOrder: jest.fn().mockResolvedValue(null),
  createOrder: jest.fn().mockResolvedValue({ id: `ord_${run}`, reference: 'JRNY01', segments: [] }),
  quoteCancellation: jest.fn(),
  getCancellation: jest.fn(),
  confirmCancellation: jest.fn(),
  suggestPlaces: jest.fn(),
};

// One payment per initialization, paid in full unless a test says otherwise.
const amounts = new Map<string, string>();

export const gateway: jest.Mocked<PaymentGateway> = {
  initialize: jest.fn().mockImplementation(({ amount }: { amount: { amount: string } }) => {
    const providerReference = `trx_${run}_${amounts.size}_${Math.random().toString(36).slice(2)}`;
    amounts.set(providerReference, amount.amount);
    return Promise.resolve({ providerReference, authorizationUrl: 'https://pay.example.com/x' });
  }),
  charge: jest.fn<Promise<string>, [StartedGatewayPayment, MobileMoneyPayer]>((payment) =>
    Promise.resolve(payment.providerReference),
  ),
  close: jest.fn().mockResolvedValue(true),
  retrieve: jest
    .fn()
    .mockImplementation((reference: string) =>
      Promise.resolve(paid(reference, amounts.get(reference) ?? '0')),
    ),
  readWebhook: jest.fn(),
};

/** What the provider says of a payment of `amount` XAF. */
export const paid = (reference: string, amount: string) => ({
  id: `evt_${reference}_${amount}`,
  type: 'payment.complete',
  outcome: 'succeeded' as const,
  references: [reference],
  amount,
  currency: 'XAF',
  occurredAt: new Date(),
  payload: {},
});

export const mailbox: Array<{ to?: unknown; subject?: string; text?: unknown }> = [];
