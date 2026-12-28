import type { Offer } from '@duffel/api/types';
import { toSupplierBaggage } from '../duffel/duffel-baggage.mapper';

const service = (id: string, type: string, passengers: string[]) => ({
  id,
  type,
  passenger_ids: passengers,
  segment_ids: ['seg_1', 'seg_2'],
  maximum_quantity: 2,
  total_amount: '30.00',
  total_currency: 'EUR',
  metadata: { type: 'checked', maximum_weight_kg: 23 },
});

const offer = (...services: ReturnType<typeof service>[]) =>
  ({
    available_services: services,
    slices: [
      {
        segments: [
          {
            id: 'seg_1',
            passengers: [{ passenger_id: 'pas_1', baggages: [{ type: 'carry_on', quantity: 1 }] }],
          },
        ],
      },
    ],
  }) as unknown as Offer;

describe('toSupplierBaggage', () => {
  /**
   * What: a bag, a cancel-for-any-reason cover, and a bag shared by two passengers or by none.
   * Objective: only what can be sold to exactly one traveller is offered.
   */
  it('keeps only the bags that apply to exactly one passenger', () => {
    const { options } = toSupplierBaggage(
      offer(
        service('ase_one', 'baggage', ['pas_1']),
        service('ase_cover', 'cancel_for_any_reason', ['pas_1']),
        service('ase_shared', 'baggage', ['pas_1', 'pas_2']),
        service('ase_nobody', 'baggage', []),
      ),
    );

    expect(options).toEqual([
      {
        serviceId: 'ase_one',
        passengerId: 'pas_1',
        segmentIds: ['seg_1', 'seg_2'],
        type: 'checked',
        maxWeightKg: 23,
        maxQuantity: 2,
        price: { amount: '30.00', currency: 'EUR' },
      },
    ]);
  });

  /**
   * What: an airline that sells nothing, with a fare that includes a cabin bag.
   * Objective: what is included is still told, per passenger and flight.
   */
  it('lists what the fare includes even with nothing to sell', () => {
    expect(toSupplierBaggage(offer())).toEqual({
      included: [{ passengerId: 'pas_1', segmentId: 'seg_1', type: 'carry_on', quantity: 1 }],
      options: [],
    });
  });
});
