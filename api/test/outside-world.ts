import type { FlightSupplier } from '@/modules/flights/domain/flight-supplier';
import type { PaymentGateway } from '@/modules/payments/domain/payment-gateway';

// What the journey cannot reach for real: the airline, the payment provider and the mailbox.
const run = Date.now();
export const OFFER_ID = `off_journey${run}`;
export const SEAT_ID = `ase_journey${run}`;
const PROVIDER_REFERENCE = `trx_journey${run}`;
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

export const supplier: jest.Mocked<FlightSupplier> = {
  search: jest.fn().mockResolvedValue([offer]),
  getOffer: jest.fn().mockResolvedValue(offer),
  getSeatMaps: jest.fn().mockResolvedValue([
    {
      segmentId: 'seg_1',
      cabins: [{ rows: [{ sections: [[seat]] }] }],
    },
  ]),
  createOrder: jest.fn().mockResolvedValue({ id: `ord_${run}`, reference: 'JRNY01', segments: [] }),
  suggestPlaces: jest.fn(),
};

export const gateway: jest.Mocked<PaymentGateway> = {
  initialize: jest.fn().mockResolvedValue({
    providerReference: PROVIDER_REFERENCE,
    authorizationUrl: 'https://pay.example.com/journey',
  }),
  charge: jest.fn(),
  retrieve: jest.fn().mockResolvedValue({
    id: `evt_${run}`,
    type: 'payment.complete',
    outcome: 'succeeded',
    references: [PROVIDER_REFERENCE],
    amount: '86587',
    currency: 'XAF',
    occurredAt: new Date(),
    payload: {},
  }),
  readWebhook: jest.fn(),
};

export const mailbox: Array<{ to?: unknown; subject?: string; text?: unknown }> = [];
