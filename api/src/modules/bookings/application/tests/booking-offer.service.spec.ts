import { ConflictException, GoneException } from '@nestjs/common';
import type { AbstractRedisService } from '../../../../infrastructure/redis/abstracts/redis-service';
import type { FlightSegment } from '../../../flights/domain/flight-offer';
import type { FlightSupplier } from '../../../flights/domain/flight-supplier';
import type { OfferDetail } from '../../../flights/domain/offer-detail';
import type { SeatMap } from '../../../flights/domain/seat-map';
import { BookingOfferService } from '../booking-offer.service';

const segment = (id: string, changes: Partial<FlightSegment> = {}): FlightSegment => ({
  id,
  origin: 'DLA',
  originName: 'Douala',
  destination: 'CDG',
  destinationName: 'Paris CDG',
  departingAt: '2030-06-01T10:05:00',
  arrivingAt: '2030-06-01T18:10:00',
  carrier: { code: 'ZZ', name: 'Duffel Airways' },
  operatedBy: { code: 'ZZ', name: 'Duffel Airways' },
  flightNumber: 'ZZ947',
  fareBasis: 'Y1',
  aircraft: null,
  cabinClass: 'economy',
  durationMinutes: 485,
  ...changes,
});

const offer = (id: string, segments: FlightSegment[], amount = '100.00'): OfferDetail => ({
  id,
  owner: { code: 'ZZ', name: 'Duffel Airways' },
  expiresAt: '2030-05-01T10:00:00Z',
  supplierTotal: { amount, currency: 'EUR' },
  base: { amount, currency: 'EUR' },
  tax: null,
  passengers: [
    { id: `${id}_adult`, type: 'adult', age: null },
    { id: `${id}_child`, type: 'child', age: 7 },
  ],
  identityDocumentsRequired: false,
  slices: [{ ...segment('slice'), segments }],
});

const map = (segmentId: string, designator: string, serviceId: string, passengerId: string) => ({
  segmentId,
  cabins: [
    {
      rows: [
        {
          sections: [
            [
              {
                type: 'seat' as const,
                designator,
                options: [{ serviceId, passengerId, price: { amount: '20.00', currency: 'EUR' } }],
              },
            ],
          ],
        },
      ],
    },
  ],
});

const chosen = offer('off_a', [segment('seg_a')]);
const copy = offer('off_b', [segment('seg_b')]);

describe('BookingOfferService', () => {
  let supplier: jest.Mocked<Pick<FlightSupplier, 'search' | 'getOffer' | 'getSeatMaps'>>;
  let offers: BookingOfferService;

  beforeEach(() => {
    supplier = {
      search: jest.fn().mockResolvedValue([copy]),
      getOffer: jest.fn().mockResolvedValue(copy),
      getSeatMaps: jest.fn(),
    };
    const redis = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
    };
    offers = new BookingOfferService(
      supplier as unknown as FlightSupplier,
      redis as unknown as AbstractRedisService,
    );
  });

  /**
   * A search built wrong finds other flights or other prices.
   * Goal: same route, date, cabin, child ages and number of connections as the chosen offer.
   */
  it('searches again for the same trip and the same passengers', async () => {
    const connecting = offer('off_a', [segment('s1'), segment('s2'), segment('s3')]);
    supplier.search.mockResolvedValue([connecting]);

    await offers.ownCopy('u1', connecting);

    expect(supplier.search).toHaveBeenCalledWith({
      origin: 'DLA',
      destination: 'CDG',
      departureDate: '2030-06-01',
      returnDate: undefined,
      adults: 1,
      childAges: [7],
      cabinClass: 'economy',
      maxConnections: 2,
    });
  });

  /**
   * A cheaper fare of the same flight may have no baggage.
   * Goal: only the same flights at the same fare, then the price closest to the one the customer saw.
   */
  it('takes the offer of the same flights and fare closest to the price seen', async () => {
    supplier.search.mockResolvedValue([
      offer('off_basic', [segment('s', { fareBasis: 'BASIC' })], '50.00'),
      offer('off_other', [segment('s', { flightNumber: 'ZZ1' })], '60.00'),
      offer('off_dear', [segment('s')], '120.00'),
      offer('off_right', [segment('s')], '101.00'),
      offer('off_cheaper', [segment('s')], '80.00'),
    ]);

    await offers.ownCopy('u1', chosen);

    expect(supplier.getOffer).toHaveBeenCalledWith('off_right');
  });

  /**
   * The flight can sell out between the search and the booking.
   * Goal: the customer learns it before paying, and no other flight is taken instead.
   */
  it('is gone when the flight is not sold any more', async () => {
    supplier.search.mockResolvedValue([
      offer('off_later', [segment('s', { departingAt: '2030-06-01T12:00:00' })]),
    ]);

    await expect(offers.ownCopy('u1', chosen)).rejects.toThrow(GoneException);
    expect(supplier.getOffer).not.toHaveBeenCalled();
  });

  /**
   * A business trip may start with an economy leg, and an economy search would not find it.
   * Goal: search the highest cabin flown.
   */
  it('searches the highest cabin of a mixed trip', async () => {
    const mixed = offer('off_a', [segment('s1'), segment('s2', { cabinClass: 'business' })]);
    supplier.search.mockResolvedValue([mixed]);

    await offers.ownCopy('u1', mixed);

    expect(supplier.search).toHaveBeenCalledWith(
      expect.objectContaining({ cabinClass: 'business' }),
    );
  });

  describe('seats', () => {
    const requested = [{ offerPassengerId: 'off_b_adult', serviceId: 'ase_a' }];
    const seatsOf = (copyMap: SeatMap) => {
      supplier.getSeatMaps
        .mockResolvedValueOnce([map('seg_a', '12A', 'ase_a', 'off_a_adult')])
        .mockResolvedValueOnce([copyMap]);
      return offers.seats(chosen, copy, requested);
    };

    /**
     * Service and passenger identifiers change with every search.
     * Goal: the customer keeps the seat number they chose, under the new identifiers.
     */
    it('keeps the chosen seat number on the new offer', async () => {
      await expect(seatsOf(map('seg_b', '12A', 'ase_b', 'off_b_adult'))).resolves.toMatchObject([
        { serviceId: 'ase_b', segmentId: 'seg_b', designator: '12A' },
      ]);
    });

    /**
     * The seat can be taken in the meantime.
     * Goal: never charge for another seat than the one chosen.
     */
    it('refuses when that seat number is not free on the new offer', async () => {
      await expect(seatsOf(map('seg_b', '14C', 'ase_b', 'off_b_adult'))).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
