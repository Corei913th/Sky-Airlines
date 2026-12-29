import { ENV } from '@/config/env';
import type { ReadThroughCache } from '@/infrastructure/redis/read-through.cache';
import type { FlightOffer } from '../../domain/flight-offer';
import type { FlightSupplier } from '../../domain/flight-supplier';
import type { FlightSearchCriteria } from '../../domain/search-criteria';
import { FlightService } from '../flight.service';

const criteria: FlightSearchCriteria = {
  origin: 'LHR',
  destination: 'JFK',
  departureDate: '2030-06-01',
  adults: 1,
  childAges: [9, 4],
  cabinClass: 'economy',
};

const offer = (id: string, amount: string): FlightOffer => ({
  id,
  owner: { code: 'BA', name: 'British Airways' },
  expiresAt: '2030-05-01T10:00:00Z',
  supplierTotal: { amount, currency: 'EUR' },
  slices: [],
});

describe('FlightService', () => {
  let supplier: jest.Mocked<FlightSupplier>;
  let keys: string[];
  let service: FlightService;

  beforeEach(() => {
    supplier = {
      search: jest.fn(),
      getOffer: jest.fn(),
      createOrder: jest.fn(),
      findOrder: jest.fn(),
      getSeatMaps: jest.fn(),
      getBaggage: jest.fn(),
      quoteCancellation: jest.fn(),
      getCancellation: jest.fn(),
      confirmCancellation: jest.fn(),
      suggestPlaces: jest.fn(),
    };
    keys = [];
    const cache = {
      remember: (key: string, _ttl: number, load: () => Promise<unknown>) => {
        keys.push(key);
        return load();
      },
    } as unknown as ReadThroughCache;
    service = new FlightService(supplier, cache);
    ENV.PLATFORM_CURRENCY = 'XAF';
    ENV.PLATFORM_FEE_PERCENT = 10;
  });

  /**
   * What: a bag at 30 EUR.
   * Objective: the traveller sees the customer price of one, and never the airline's.
   */
  it('shows each bag at the customer price', async () => {
    supplier.getBaggage.mockResolvedValue({
      included: [],
      options: [
        {
          serviceId: 'ase_1',
          passengerId: 'pas_1',
          segmentIds: ['seg_1'],
          type: 'checked',
          maxWeightKg: 23,
          maxQuantity: 2,
          price: { amount: '30.00', currency: 'EUR' },
        },
      ],
    });

    const { options } = await service.getBaggage('off_1');

    expect(options[0].total).toEqual({ amount: '21647', currency: 'XAF' });
    expect(options[0]).not.toHaveProperty('price');
  });

  describe('search', () => {
    it('shows the customer price in the platform currency, hides the supplier price, sorts by price', async () => {
      supplier.search.mockResolvedValue([offer('expensive', '200.00'), offer('cheap', '100.00')]);

      const result = await service.search(criteria);

      // 100.00 EUR = 65 596 XAF, plus 10 % = 72 156; 200.00 EUR = 131 191 XAF, plus 10 % = 144 310.
      expect(result.map((o) => [o.id, o.total])).toEqual([
        ['cheap', { amount: '72156', currency: 'XAF' }],
        ['expensive', { amount: '144310', currency: 'XAF' }],
      ]);
      expect(result[0]).not.toHaveProperty('supplierTotal');
    });

    it('marks the offers one Mobile Money payment can carry', async () => {
      ENV.MOBILE_MONEY_MAX_AMOUNT = 100_000;
      supplier.search.mockResolvedValue([offer('cheap', '100.00'), offer('expensive', '200.00')]);

      const result = await service.search(criteria);

      expect(result.map((o) => o.payableByMobileMoney)).toEqual([true, false]);
    });

    it('keeps only the 50 cheapest offers, before they reach the cache', async () => {
      supplier.search.mockResolvedValue(
        Array.from({ length: 60 }, (_, i) => offer(`o${i}`, `${600 - i}.00`)),
      );

      const result = await service.search(criteria);

      expect(result).toHaveLength(50);
      expect(result[0].id).toBe('o59');
      expect(result[49].id).toBe('o10');
    });

    it('uses the same cache key whatever the order of the children ages', async () => {
      supplier.search.mockResolvedValue([]);

      await service.search(criteria);
      await service.search({ ...criteria, childAges: [4, 9] });
      await service.search({ ...criteria, adults: 2 });

      expect(keys[0]).toBe(keys[1]);
      expect(keys[2]).not.toBe(keys[0]);
    });

    it('lets a supplier failure through and keeps nothing', async () => {
      supplier.search.mockRejectedValue(new Error('supplier down'));

      await expect(service.search(criteria)).rejects.toThrow('supplier down');
    });
  });

  describe('getOffer', () => {
    it('returns the customer price and nothing needed only to book', async () => {
      supplier.getOffer.mockResolvedValue({
        ...offer('off_1', '100.00'),
        base: { amount: '80.00', currency: 'EUR' },
        tax: null,
        passengers: [{ id: 'pas_1', type: 'adult', age: null }],
        identityDocumentsRequired: false,
      });

      const result = await service.getOffer('off_1');

      expect(result).toEqual({
        id: 'off_1',
        owner: { code: 'BA', name: 'British Airways' },
        expiresAt: '2030-05-01T10:00:00Z',
        slices: [],
        passengers: [{ id: 'pas_1', type: 'adult', age: null }],
        identityDocumentsRequired: false,
        total: { amount: '72156', currency: 'XAF' },
        payableByMobileMoney: true,
      });
      expect(keys).toEqual([]);
    });
  });

  describe('getSeatMaps', () => {
    const map = {
      segmentId: 'seg_1',
      cabins: [
        {
          rows: [
            {
              sections: [
                [
                  {
                    type: 'seat' as const,
                    designator: '1A',
                    options: [
                      {
                        serviceId: 'ase_1',
                        passengerId: 'pas_1',
                        price: { amount: '100.00', currency: 'EUR' },
                      },
                    ],
                  },
                  { type: 'lavatory' as const },
                ],
              ],
            },
          ],
        },
      ],
    };

    it('prices each seat for the customer and drops the supplier cost', async () => {
      supplier.getSeatMaps.mockResolvedValue([map]);

      const [result] = await service.getSeatMaps('off_1');

      expect(result.cabins[0].rows[0].sections[0]).toEqual([
        {
          type: 'seat',
          designator: '1A',
          options: [
            {
              serviceId: 'ase_1',
              passengerId: 'pas_1',
              total: { amount: '72156', currency: 'XAF' },
            },
          ],
        },
        { type: 'lavatory' },
      ]);
      expect(JSON.stringify(result)).not.toContain('EUR');
      expect(keys).toEqual([]);
    });

    it('answers an empty list when there is no seat map', async () => {
      supplier.getSeatMaps.mockResolvedValue([]);

      await expect(service.getSeatMaps('off_1')).resolves.toEqual([]);
    });
  });

  describe('suggestPlaces', () => {
    it('normalizes the query for both the cache key and the supplier', async () => {
      supplier.suggestPlaces.mockResolvedValue([]);

      await service.suggestPlaces('  Paris ');

      expect(keys).toEqual(['flights:places:paris']);
      expect(supplier.suggestPlaces).toHaveBeenCalledWith('paris');
    });
  });
});
