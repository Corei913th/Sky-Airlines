import {
  ConflictException,
  GoneException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { CreateBookingDto } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import type { OfferDetail } from '../../../flights/domain/offer-detail';
import type { FlightSupplier } from '../../../flights/domain/flight-supplier';
import type { AbstractRedisService } from '../../../../infrastructure/redis/abstracts/redis-service';
import type { PassengerProfileService } from '../../../passengers/application/passenger-profile.service';
import type { PassengerProfile } from '../../../passengers/domain/passenger-profile';
import type { Booking } from '../../domain/booking';
import { BookingStatus } from '../../domain/booking';
import type { BookingRepository } from '../../domain/booking.repository';
import { BookingOfferService } from '../booking-offer.service';
import { BookingService } from '../booking.service';
import { NewBookingMapper } from '../mappers/new-booking.mapper';

const offer: OfferDetail = {
  id: 'off_1',
  owner: { code: 'ET', name: 'Ethiopian Airlines' },
  expiresAt: '2030-05-01T10:00:00Z',
  supplierTotal: { amount: '100.00', currency: 'EUR' },
  base: { amount: '80.00', currency: 'EUR' },
  tax: { amount: '20.00', currency: 'EUR' },
  passengers: [{ id: 'pas_1', type: 'adult', age: null }],
  identityDocumentsRequired: false,
  slices: [
    {
      origin: 'DLA',
      originName: 'Douala',
      destination: 'CDG',
      destinationName: 'Paris CDG',
      departingAt: '2030-06-01T10:05:00',
      arrivingAt: '2030-06-01T13:10:00',
      durationMinutes: 485,
      segments: [
        {
          id: 'seg_1',
          origin: 'DLA',
          originName: 'Douala',
          destination: 'CDG',
          destinationName: 'Paris CDG',
          departingAt: '2030-06-01T10:05:00',
          arrivingAt: '2030-06-01T13:10:00',
          carrier: { code: 'ET', name: 'Ethiopian Airlines' },
          operatedBy: { code: 'ET', name: 'Ethiopian Airlines' },
          flightNumber: 'ET901',
          aircraft: null,
          cabinClass: 'economy',
          durationMinutes: 485,
        },
      ],
    },
  ],
};

const booking = { id: 'b1', status: BookingStatus.PENDING } as Booking;
const ada = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: '1990-12-31',
  gender: 'FEMALE',
  title: 'MS',
} as const;
const PROFILE_ID = '00000000-0000-4000-8000-000000000001';
const PROFILE_ID_2 = '00000000-0000-4000-8000-000000000002';
const contact = { email: 'ada@example.com', phone: '+237677123456' };

const profile = (id: string, overrides: Partial<PassengerProfile> = {}): PassengerProfile => ({
  id,
  ...ada,
  createdAt: new Date(0),
  updatedAt: new Date(0),
  ...overrides,
});

const dto = (overrides: Partial<CreateBookingDto> = {}): CreateBookingDto => ({
  offerId: 'off_1',
  expectedTotal: { amount: '72156', currency: 'XAF' },
  contact,
  passengers: [ada],
  ...overrides,
});

describe('BookingService', () => {
  let supplier: jest.Mocked<FlightSupplier>;
  let bookings: jest.Mocked<BookingRepository>;
  let profiles: jest.Mocked<Pick<PassengerProfileService, 'getMany'>>;
  let service: BookingService;
  let redis: jest.Mocked<Pick<AbstractRedisService, 'get' | 'set' | 'del'>>;

  beforeEach(() => {
    ENV.PLATFORM_CURRENCY = 'XAF';
    ENV.PLATFORM_FEE_PERCENT = 10;
    supplier = {
      search: jest.fn().mockResolvedValue([offer]),
      getOffer: jest.fn().mockResolvedValue(offer),
      createOrder: jest.fn(),
      findOrder: jest.fn(),
      getSeatMaps: jest.fn(),
      getBaggage: jest.fn(),
      quoteCancellation: jest.fn(),
      getCancellation: jest.fn(),
      confirmCancellation: jest.fn(),
      suggestPlaces: jest.fn(),
    };
    bookings = {
      create: jest.fn().mockResolvedValue(booking),
      findOne: jest.fn(),
      findAllByUser: jest.fn(),
      cancel: jest.fn(),
      claimForOrder: jest.fn(),
      findConfirming: jest.fn(),
      confirm: jest.fn(),
      fail: jest.fn(),
      expirePending: jest.fn(),
      dueForReminder: jest.fn(),
    };
    profiles = { getMany: jest.fn().mockResolvedValue([]) };
    const kept = new Map<string, string>();
    redis = {
      get: jest.fn((key: string) => Promise.resolve(kept.get(key) ?? null)),
      set: jest.fn((key: string, value: string) => Promise.resolve(void kept.set(key, value))),
      del: jest.fn((key: string) => Promise.resolve(Number(kept.delete(key)))),
    };
    service = new BookingService(
      new BookingOfferService(supplier, redis as unknown as AbstractRedisService),
      bookings,
      profiles as unknown as PassengerProfileService,
      new NewBookingMapper(),
    );
  });

  describe('create', () => {
    it('snapshots the offer with the customer price, and pairs each traveller with its slot', async () => {
      await expect(service.create('u1', dto())).resolves.toBe(booking);

      expect(bookings.create).toHaveBeenCalledWith('u1', {
        requestedOfferId: 'off_1',
        offerId: 'off_1',
        expiresAt: new Date('2030-05-01T10:00:00Z'),
        supplierBase: offer.base,
        supplierTax: offer.tax,
        supplierTotal: offer.supplierTotal,
        platformFee: { amount: '6560', currency: 'XAF' },
        customerTotal: { amount: '72156', currency: 'XAF' },
        contact,
        travellers: [{ ...ada, offerPassengerId: 'pas_1' }],
        slices: offer.slices,
        supplierServices: { amount: '0.00', currency: 'EUR' },
        seats: [],
        bags: [],
      });
    });

    /**
     * The supplier sells one order per search, and both users saw the same cached one.
     * Goal: two bookings of the same offer never order from the same search.
     */
    it('gives two users who chose the same offer an offer of their own search', async () => {
      let searches = 0;
      supplier.search.mockImplementation(() =>
        Promise.resolve([{ ...offer, id: `off_search${++searches}` }]),
      );
      supplier.getOffer.mockImplementation((id) => Promise.resolve({ ...offer, id }));

      await service.create('u1', dto());
      await service.create('u2', dto());

      expect(bookings.create.mock.calls.map(([, b]) => [b.requestedOfferId, b.offerId])).toEqual([
        ['off_1', 'off_search1'],
        ['off_1', 'off_search2'],
      ]);
    });

    /**
     * The supplier may give another price at every search.
     * Goal: the price shown after a change can be accepted, on the same offer, and is then let go.
     */
    it('keeps the copy until the new price is accepted, then searches again', async () => {
      let searches = 0;
      supplier.search.mockImplementation(() =>
        Promise.resolve([{ ...offer, id: `off_search${++searches}` }]),
      );
      const stale = dto({ expectedTotal: { amount: '1', currency: 'XAF' } });

      await expect(service.create('u1', stale)).rejects.toThrow(ConflictException);
      await service.create('u1', dto());
      expect(searches).toBe(1);

      await service.create('u1', dto());
      expect(searches).toBe(2);
    });

    describe('seats', () => {
      const seat = (designator: string, serviceId: string, passengerId: string) => ({
        type: 'seat' as const,
        designator,
        options: [{ serviceId, passengerId, price: { amount: '20.00', currency: 'EUR' } }],
      });
      const maps = [
        {
          segmentId: 'seg_1',

          cabins: [
            {
              rows: [
                {
                  sections: [[seat('12A', 'ase_1', 'pas_1'), seat('12B', 'ase_other', 'pas_2')]],
                },
              ],
            },
          ],
        },
      ];
      const withSeats = (serviceIds: string[], total = '86587') =>
        dto({
          expectedTotal: { amount: total, currency: 'XAF' },
          seats: serviceIds.map((serviceId) => ({ passenger: 0, serviceId })),
        });
      const codeOf = async (request: CreateBookingDto) => {
        const error = await service.create('u1', request).catch((e: ConflictException) => e);
        return (error as ConflictException).getResponse();
      };

      beforeEach(() => supplier.getSeatMaps.mockResolvedValue(maps));

      it('adds each seat to the customer total and to the supplier total, to the franc', async () => {
        await service.create('u1', withSeats(['ase_1']));

        expect(bookings.create).toHaveBeenCalledWith(
          'u1',
          expect.objectContaining({
            customerTotal: { amount: '86587', currency: 'XAF' },
            platformFee: { amount: '7872', currency: 'XAF' },
            supplierTotal: { amount: '120.00', currency: 'EUR' },
            supplierServices: { amount: '20.00', currency: 'EUR' },
            seats: [
              {
                serviceId: 'ase_1',
                segmentId: 'seg_1',
                offerPassengerId: 'pas_1',
                designator: '12A',
                supplierPrice: { amount: '20.00', currency: 'EUR' },
                price: { amount: '14431', currency: 'XAF' },
              },
            ],
          }),
        );
      });

      it('compares the price the browser shows with the total including seats', async () => {
        await expect(codeOf(withSeats(['ase_1'], '72156'))).resolves.toMatchObject({
          data: { code: 'PRICE_CHANGED', total: { amount: '86587', currency: 'XAF' } },
        });
      });

      it.each([
        ['that does not exist, or was taken meanwhile', ['ase_gone']],
        ['of another passenger', ['ase_other']],
        ['chosen twice on one flight', ['ase_1', 'ase_1']],
      ])('refuses a seat %s', async (_name, serviceIds) => {
        await expect(codeOf(withSeats(serviceIds))).resolves.toMatchObject({
          data: { code: 'SEAT_UNAVAILABLE' },
        });
        expect(bookings.create).not.toHaveBeenCalled();
      });

      it('does not read the seat maps of a booking without seats', async () => {
        await service.create('u1', dto());

        expect(supplier.getSeatMaps).not.toHaveBeenCalled();
      });
    });

    describe('bags', () => {
      const option = (serviceId: string, passengerId: string, currency = 'EUR') => ({
        serviceId,
        passengerId,
        segmentIds: ['seg_1'],
        type: 'checked' as const,
        maxWeightKg: 23,
        maxQuantity: 2,
        price: { amount: '30.00', currency },
      });
      const sells = (...options: ReturnType<typeof option>[]) =>
        supplier.getBaggage.mockResolvedValue({ included: [], options });
      const withBags = (
        bags: Array<{ passenger?: number; serviceId?: string; quantity?: number }>,
        total = '115450',
      ) =>
        dto({
          expectedTotal: { amount: total, currency: 'XAF' },
          baggage: bags.map((bag) => ({ passenger: 0, serviceId: 'ase_1', quantity: 2, ...bag })),
        });
      const codeOf = async (request: CreateBookingDto) => {
        const error = await service.create('u1', request).catch((e: ConflictException) => e);
        return (error as ConflictException).getResponse();
      };

      beforeEach(() => sells(option('ase_1', 'pas_1')));

      /**
       * What: two bags of 30 EUR on a 100 EUR flight.
       * Objective: each is converted and marked up alone, then multiplied, and the supplier is owed both.
       */
      it('adds the customer price of one bag times the quantity, to the franc', async () => {
        await service.create('u1', withBags([{}]));

        expect(bookings.create).toHaveBeenCalledWith(
          'u1',
          expect.objectContaining({
            customerTotal: { amount: '115450', currency: 'XAF' },
            platformFee: { amount: '10496', currency: 'XAF' },
            supplierServices: { amount: '60.00', currency: 'EUR' },
            supplierTotal: { amount: '160.00', currency: 'EUR' },
            bags: [
              expect.objectContaining({
                serviceId: 'ase_1',
                quantity: 2,
                price: { amount: '21647', currency: 'XAF' },
                total: { amount: '43294', currency: 'XAF' },
              }),
            ],
          }),
        );
      });

      /**
       * What: the browser shows the price of the flight alone, or of one bag, while asking for two.
       * Objective: nothing the browser sends about the price is trusted.
       */
      it.each(['72156', '93803'])(
        'answers the new price when the browser shows %s',
        async (total) => {
          await expect(codeOf(withBags([{}], total))).resolves.toMatchObject({
            data: { code: 'PRICE_CHANGED', total: { amount: '115450', currency: 'XAF' } },
          });
        },
      );

      /**
       * What: every request the airline would not honour, or that would charge twice.
       * Objective: refused before anything is stored or paid.
       */
      it.each([
        ['that is not sold', [{ serviceId: 'ase_gone' }]],
        ['over the maximum', [{ quantity: 3 }]],
        ['asked twice, to pass the maximum', [{}, {}]],
        ['for a traveller who does not exist', [{ passenger: 7 }]],
      ])('refuses a bag %s', async (_name, bags) => {
        await expect(codeOf(withBags(bags))).resolves.toMatchObject({
          data: { code: 'BAGGAGE_UNAVAILABLE' },
        });
        expect(bookings.create).not.toHaveBeenCalled();
      });

      /**
       * What: the same bag priced in another currency than the offer.
       * Objective: amounts of two currencies are never added up.
       */
      it('refuses a bag in another currency', async () => {
        sells(option('ase_1', 'pas_1', 'GBP'));

        await expect(codeOf(withBags([{}]))).resolves.toMatchObject({
          data: { code: 'BAGGAGE_UNAVAILABLE' },
        });
      });

      /**
       * What: two adults, and the first asks for the service sold to the second (the same bag, same price).
       * Objective: a bag is never moved silently from one traveller to another.
       */
      it("refuses another passenger's bag, even when the same one exists for the asker", async () => {
        supplier.getOffer.mockResolvedValue({
          ...offer,
          passengers: [
            { id: 'pas_1', type: 'adult', age: null },
            { id: 'pas_2', type: 'adult', age: null },
          ],
        });
        sells(option('ase_1', 'pas_1'), option('ase_2', 'pas_2'));

        const request = {
          ...withBags([{ serviceId: 'ase_2' }]),
          passengers: [ada, { ...ada }],
        };

        await expect(codeOf(request)).resolves.toMatchObject({
          data: { code: 'BAGGAGE_UNAVAILABLE' },
        });
      });

      it('does not ask the airline about bags for a booking without any', async () => {
        await service.create('u1', dto());

        expect(supplier.getBaggage).not.toHaveBeenCalled();
      });
    });

    describe('saved profiles', () => {
      it('takes them from the caller, and records which profile each traveller came from', async () => {
        profiles.getMany.mockResolvedValue([profile(PROFILE_ID)]);

        await service.create('u1', dto({ passengers: [{ profileId: PROFILE_ID }] }));

        expect(profiles.getMany).toHaveBeenCalledWith('u1', [PROFILE_ID]);
        expect(bookings.create).toHaveBeenCalledWith(
          'u1',
          expect.objectContaining({
            travellers: [{ ...ada, profileId: PROFILE_ID, offerPassengerId: 'pas_1' }],
          }),
        );
      });

      it('loads all of them with one call, however many there are, and none for typed-in travellers', async () => {
        supplier.getOffer.mockResolvedValue({
          ...offer,
          passengers: [
            { id: 'pas_1', type: 'adult', age: null },
            { id: 'pas_2', type: 'adult', age: null },
            { id: 'pas_3', type: 'adult', age: null },
          ],
        });
        profiles.getMany.mockResolvedValue([profile(PROFILE_ID), profile(PROFILE_ID_2)]);

        await service.create(
          'u1',
          dto({ passengers: [{ profileId: PROFILE_ID }, ada, { profileId: PROFILE_ID_2 }] }),
        );

        expect(profiles.getMany).toHaveBeenCalledTimes(1);
        expect(profiles.getMany).toHaveBeenCalledWith('u1', [PROFILE_ID, PROFILE_ID_2]);
      });

      it("is a 404, before any supplier call, for a profile that is not the caller's", async () => {
        profiles.getMany.mockRejectedValue(new NotFoundException());

        await expect(
          service.create('u1', dto({ passengers: [{ profileId: PROFILE_ID }] })),
        ).rejects.toThrow(NotFoundException);
        expect(supplier.getOffer).not.toHaveBeenCalled();
      });

      it('refuses a profile that lacks what an order needs', async () => {
        profiles.getMany.mockResolvedValue([
          profile(PROFILE_ID, { dateOfBirth: null, gender: null, title: null }),
        ]);

        await expect(
          service.create('u1', dto({ passengers: [{ profileId: PROFILE_ID }] })),
        ).rejects.toThrow(UnprocessableEntityException);
      });

      /**
       * What: a profile saved before the name rule, holding a name no ticket can carry.
       * Objective: it must not reach payment by being sent as an identifier.
       */
      it('refuses a saved profile whose name the airline would refuse', async () => {
        profiles.getMany.mockResolvedValue([profile(PROFILE_ID, { lastName: '---' })]);

        await expect(
          service.create('u1', dto({ passengers: [{ profileId: PROFILE_ID }] })),
        ).rejects.toMatchObject({ response: { data: { code: 'PASSENGER_NAME_INVALID' } } });
        expect(bookings.create).not.toHaveBeenCalled();
      });
    });

    it('answers 409 with the new price when it changed, and stores nothing', async () => {
      const error = await service
        .create('u1', dto({ expectedTotal: { amount: '99000', currency: 'XAF' } }))
        .catch((e: ConflictException) => e);

      expect(error).toBeInstanceOf(ConflictException);
      expect((error as ConflictException).getResponse()).toMatchObject({
        message: 'The price has changed',
        data: { code: 'PRICE_CHANGED', total: { amount: '72156', currency: 'XAF' } },
      });
      expect(bookings.create).not.toHaveBeenCalled();
    });

    it('answers 409 when the currency is not the one shown', async () => {
      await expect(
        service.create('u1', dto({ expectedTotal: { amount: '72156', currency: 'EUR' } })),
      ).rejects.toThrow(ConflictException);
    });

    it('refuses an offer that needs identity documents', async () => {
      supplier.getOffer.mockResolvedValue({ ...offer, identityDocumentsRequired: true });

      await expect(service.create('u1', dto())).rejects.toThrow(UnprocessableEntityException);
      expect(bookings.create).not.toHaveBeenCalled();
    });

    it('lets an expired or unknown offer through as the supplier reports it', async () => {
      supplier.getOffer.mockRejectedValue(new GoneException());

      await expect(service.create('u1', dto())).rejects.toThrow(GoneException);
    });

    it('refuses travellers that do not fit the offer', async () => {
      await expect(
        service.create('u1', dto({ passengers: [{ ...ada, dateOfBirth: '2025-01-01' }] })),
      ).rejects.toThrow(UnprocessableEntityException);
    });
  });

  it('reads a booking of the caller', async () => {
    bookings.findOne.mockResolvedValue(booking);

    await expect(service.get('u1', 'b1')).resolves.toBe(booking);
    expect(bookings.findOne).toHaveBeenCalledWith('u1', 'b1');
  });

  it("answers 404 for a booking that is missing or someone else's", async () => {
    bookings.findOne.mockResolvedValue(null);

    await expect(service.get('u1', 'b1')).rejects.toThrow(NotFoundException);
  });

  it('lists the caller bookings, newest first, capped', async () => {
    bookings.findAllByUser.mockResolvedValue([booking]);

    await expect(service.list('u1')).resolves.toEqual([booking]);
    expect(bookings.findAllByUser).toHaveBeenCalledWith('u1', 200);
  });

  describe('cancel', () => {
    it('cancels a pending booking and returns it', async () => {
      bookings.cancel.mockResolvedValue(true);
      bookings.findOne.mockResolvedValue({ ...booking, status: BookingStatus.CANCELLED });

      await expect(service.cancel('u1', 'b1')).resolves.toMatchObject({
        status: BookingStatus.CANCELLED,
      });
    });

    it('answers 404 when it is not the caller booking', async () => {
      bookings.cancel.mockResolvedValue(false);
      bookings.findOne.mockResolvedValue(null);

      await expect(service.cancel('u1', 'b1')).rejects.toThrow(NotFoundException);
    });

    it('answers 409 when it is no longer pending', async () => {
      bookings.cancel.mockResolvedValue(false);
      bookings.findOne.mockResolvedValue({ ...booking, status: BookingStatus.CONFIRMED });

      await expect(service.cancel('u1', 'b1')).rejects.toThrow(ConflictException);
    });
  });

  it('expires the pending bookings whose offer has expired', async () => {
    bookings.expirePending.mockResolvedValue(3);

    await expect(service.expirePending()).resolves.toBe(3);
    expect(bookings.expirePending).toHaveBeenCalledWith(expect.any(Date));
  });
});
