import type { BaggageService } from '../../../flights/domain/baggage';
import type { OfferDetail } from '../../../flights/domain/offer-detail';
import { translateBags } from '../translate-bags';

const offer = (...segments: string[]) =>
  ({ slices: [{ segments: segments.map((id) => ({ id })) }] }) as unknown as OfferDetail;

const bag = (serviceId: string, changes: Partial<BaggageService> = {}): BaggageService => ({
  serviceId,
  passengerId: 'old',
  segmentIds: ['a1'],
  type: 'checked',
  maxWeightKg: 23,
  maxQuantity: 2,
  price: { amount: '30.00', currency: 'EUR' },
  ...changes,
});

const copyBag = (serviceId: string, changes: Partial<BaggageService> = {}) =>
  bag(serviceId, { passengerId: 'new', segmentIds: ['b1'], ...changes });

const translate = (old: BaggageService[], copies: BaggageService[], ...serviceIds: string[]) =>
  translateBags(
    { offer: offer('a1', 'a2'), options: old },
    { offer: offer('b1', 'b2'), options: copies },
    serviceIds.map((serviceId) => ({
      serviceId,
      quantity: 1,
      chosenPassengerId: 'old',
      offerPassengerId: 'new',
    })),
  ).map((r) => r.serviceId);

describe('translateBags', () => {
  /**
   * What: the copy sells look-alikes that differ by flight, type, weight or passenger, and the right one last.
   * Objective: the customer pays for the bag they chose, on the flight they chose it for.
   */
  it('takes the bag of the same flight position, type, weight and passenger', () => {
    const copies = [
      copyBag('other_flight', { segmentIds: ['b2'] }),
      copyBag('both_flights', { segmentIds: ['b1', 'b2'] }),
      copyBag('cabin', { type: 'carry_on' }),
      copyBag('heavier', { maxWeightKg: 32 }),
      copyBag('someone_else', { passengerId: 'x' }),
      copyBag('right'),
    ];

    expect(translate([bag('s')], copies, 's')).toEqual(['right']);
  });

  /**
   * What: two services that look identical.
   * Objective: they stay two, instead of both becoming the first and being refused as a duplicate.
   */
  it('keeps two look-alike bags apart', () => {
    expect(translate([bag('s1'), bag('s2')], [copyBag('c1'), copyBag('c2')], 's1', 's2')).toEqual([
      'c1',
      'c2',
    ]);
  });

  /**
   * What: a weight the copy no longer sells, and a service the chosen offer never had.
   * Objective: nothing close enough is substituted.
   */
  it('gives an empty service when there is no equivalent', () => {
    const copies = [copyBag('heavier', { maxWeightKg: 32 })];

    expect(translate([bag('s')], copies, 's', 'unknown')).toEqual(['', '']);
  });
});
