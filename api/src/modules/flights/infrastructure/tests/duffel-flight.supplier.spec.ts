import { DuffelError } from '@duffel/api';
import type { Duffel } from '@duffel/api';
import { BadGatewayException, GoneException, UnprocessableEntityException } from '@nestjs/common';
import type { LoggerService } from '@/infrastructure/logger/logger';
import type { FlightSearchCriteria } from '../../domain/search-criteria';
import { DuffelFlightSupplier } from '../duffel/duffel-flight.supplier';

describe('DuffelFlightSupplier', () => {
  const create = jest.fn();
  const list = jest.fn();
  const get = jest.fn();
  const seatMaps = jest.fn();
  const listOrders = jest.fn();
  const logger = { error: jest.fn() };
  const supplier = new DuffelFlightSupplier(
    {
      offerRequests: { create },
      suggestions: { list },
      offers: { get },
      seatMaps: { get: seatMaps },
      orders: { listWithGenerator: listOrders },
    } as unknown as Duffel,
    logger as unknown as LoggerService,
  );

  const criteria: FlightSearchCriteria = {
    origin: 'LHR',
    destination: 'JFK',
    departureDate: '2030-06-01',
    adults: 2,
    childAges: [7],
    cabinClass: 'business',
    maxConnections: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    create.mockResolvedValue({ data: { offers: [] } });
  });

  describe('findOrder', () => {
    const order = (id: string, bookingId: string | null, cancelledAt: string | null = null) => ({
      id,
      booking_reference: `REF_${id}`,
      metadata: bookingId ? { booking_id: bookingId } : null,
      cancelled_at: cancelledAt,
      slices: [],
    });
    const answer = (...orders: ReturnType<typeof order>[]) =>
      listOrders.mockReturnValue(
        (async function* () {
          for (const data of orders) yield await Promise.resolve({ data });
        })(),
      );

    /**
     * What: namesakes, an untagged order, then ours.
     * Objective: a traveller never receives someone else's ticket.
     */
    it('picks the order tagged with our booking id among those of the same name', async () => {
      answer(order('ord_1', 'b2'), order('ord_2', null), order('ord_3', 'b1'));

      await expect(supplier.findOrder('b1', 'Lovelace')).resolves.toEqual({
        id: 'ord_3',
        reference: 'REF_ord_3',
        segments: [],
      });
      expect(listOrders).toHaveBeenCalledWith({ 'passenger_name[]': ['Lovelace'] });
    });

    /**
     * What: only other bookings' orders, and a cancelled one of ours.
     * Objective: never confirm a booking with a ticket that is not valid for it.
     */
    it('finds nothing among other bookings and cancelled orders', async () => {
      answer(order('ord_1', 'b2'), order('ord_2', 'b1', '2030-01-01T00:00:00Z'));

      await expect(supplier.findOrder('b1', 'Lovelace')).resolves.toBeNull();
    });

    /**
     * What: the supplier fails while listing.
     * Objective: an outage is an error, never read as "no order".
     */
    it('throws instead of answering null when the supplier fails', async () => {
      listOrders.mockImplementation(() => {
        throw new Error('timeout');
      });

      await expect(supplier.findOrder('b1', 'Lovelace')).rejects.toThrow(BadGatewayException);
    });
  });

  describe('getBaggage', () => {
    const answer = (expiresAt: string) =>
      get.mockResolvedValue({
        data: { expires_at: expiresAt, available_services: [], slices: [] },
      });

    /**
     * What: the bags of a live offer.
     * Objective: Duffel is asked for the services, which it leaves out by default.
     */
    it('asks for the available services', async () => {
      answer('2999-01-01T00:00:00Z');

      await expect(supplier.getBaggage('off_1')).resolves.toEqual({ included: [], options: [] });
      expect(get).toHaveBeenCalledWith('off_1', { return_available_services: true });
    });

    /**
     * What: Duffel still answers an offer past its expiry.
     * Objective: no bag is priced on an offer that cannot be bought.
     */
    it('is gone when the offer has expired', async () => {
      answer('2000-01-01T00:00:00Z');

      await expect(supplier.getBaggage('off_1')).rejects.toThrow(GoneException);
    });
  });

  describe('getSeatMaps', () => {
    const service = (id: string, passengerId: string) => ({
      id,
      passenger_id: passengerId,
      total_amount: '25.00',
      total_currency: 'EUR',
    });
    const answer = (elements: unknown[]) => ({
      data: [
        {
          segment_id: 'seg_1',
          slice_id: 'sli_1',
          cabins: [
            { deck: 0, aisles: 1, cabin_class: 'economy', rows: [{ sections: [{ elements }] }] },
          ],
        },
      ],
    });
    const elementsOf = async () => {
      const [map] = await supplier.getSeatMaps('off_1');
      return map.cabins[0].rows[0].sections[0];
    };

    it('reads a seat with one price per passenger', async () => {
      seatMaps.mockResolvedValue(
        answer([
          {
            type: 'seat',
            designator: '1A',
            available_services: [service('ase_1', 'pas_1'), service('ase_2', 'pas_2')],
          },
        ]),
      );

      await expect(elementsOf()).resolves.toEqual([
        {
          type: 'seat',
          designator: '1A',
          options: [
            {
              serviceId: 'ase_1',
              passengerId: 'pas_1',
              price: { amount: '25.00', currency: 'EUR' },
            },
            {
              serviceId: 'ase_2',
              passengerId: 'pas_2',
              price: { amount: '25.00', currency: 'EUR' },
            },
          ],
        },
      ]);
      expect(seatMaps).toHaveBeenCalledWith({ offer_id: 'off_1' });
    });

    it('keeps a taken seat without any option, and the rest of the cabin', async () => {
      seatMaps.mockResolvedValue(
        answer([{ type: 'seat', designator: '1B', available_services: [] }, { type: 'lavatory' }]),
      );

      await expect(elementsOf()).resolves.toEqual([
        { type: 'seat', designator: '1B', options: [] },
        { type: 'lavatory' },
      ]);
    });

    it('answers an empty list when the airline gives no seat map', async () => {
      seatMaps.mockResolvedValue({ data: [] });

      await expect(supplier.getSeatMaps('off_1')).resolves.toEqual([]);
    });

    it('answers an empty list when the airline says its seat map is unavailable', async () => {
      seatMaps.mockRejectedValue(
        new DuffelError({
          meta: { status: 422, request_id: 'req' },
          errors: [{ code: 'seat_map_unavailable' }],
          headers: new Headers(),
        } as unknown as ConstructorParameters<typeof DuffelError>[0]),
      );

      await expect(supplier.getSeatMaps('off_1')).resolves.toEqual([]);
      expect(logger.error).not.toHaveBeenCalled();
    });

    it('answers 410 when the offer is gone', async () => {
      const gone = new DuffelError({
        meta: { status: 404, request_id: 'req' },
        errors: [],
        headers: new Headers(),
      } as unknown as ConstructorParameters<typeof DuffelError>[0]);
      seatMaps.mockRejectedValue(gone);

      await expect(supplier.getSeatMaps('off_1')).rejects.toThrow(GoneException);
    });
  });

  describe('search', () => {
    it('asks for one slice, one passenger per adult and one per child age', async () => {
      await supplier.search(criteria);

      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({
          slices: [expect.objectContaining({ origin: 'LHR', destination: 'JFK' })],
          passengers: [{ type: 'adult' }, { type: 'adult' }, { age: 7 }],
          cabin_class: 'business',
          max_connections: 1,
          return_offers: true,
        }),
      );
    });

    it('adds the way back for a round trip', async () => {
      await supplier.search({ ...criteria, returnDate: '2030-06-15' });

      const [{ slices }] = create.mock.calls[0] as [{ slices: unknown[] }];
      expect(slices).toEqual([
        expect.objectContaining({
          origin: 'LHR',
          destination: 'JFK',
          departure_date: '2030-06-01',
        }),
        expect.objectContaining({
          origin: 'JFK',
          destination: 'LHR',
          departure_date: '2030-06-15',
        }),
      ]);
    });

    it('answers 502 and logs the cause when the supplier fails', async () => {
      create.mockRejectedValue(new Error('rate limited'));

      await expect(supplier.search(criteria)).rejects.toThrow(BadGatewayException);
      expect(logger.error).toHaveBeenCalledWith(
        'Flight supplier request failed',
        expect.any(String),
        { cause: 'rate limited', status: null, codes: [] },
      );
    });
  });

  describe('getOffer', () => {
    const duffelError = (status: number, code = 'not_found') =>
      new DuffelError({
        meta: { status } as never,
        errors: [{ code }] as never,
        headers: {} as never,
      });

    it('answers 410 when the supplier does not know the offer', async () => {
      get.mockRejectedValue(duffelError(404));

      await expect(supplier.getOffer('off_1')).rejects.toThrow(GoneException);
    });

    it('answers 410 when the supplier refuses with offer_no_longer_available', async () => {
      get.mockRejectedValue(duffelError(422, 'offer_no_longer_available'));

      await expect(supplier.getOffer('off_1')).rejects.toThrow(GoneException);
    });

    it('answers 422 and logs the status and codes when the supplier rejects the request', async () => {
      get.mockRejectedValue(duffelError(422, 'validation_error'));

      await expect(supplier.getOffer('off_1')).rejects.toThrow(UnprocessableEntityException);
      expect(logger.error).toHaveBeenCalledWith(
        'Flight supplier request failed',
        expect.any(String),
        expect.objectContaining({ status: 422, codes: ['validation_error'] }),
      );
    });

    it('answers 410 when the offer has expired', async () => {
      get.mockResolvedValue({ data: { expires_at: '2001-01-01T00:00:00Z' } });

      await expect(supplier.getOffer('off_1')).rejects.toThrow(GoneException);
    });

    it('answers 502 for any other supplier failure', async () => {
      get.mockRejectedValue(duffelError(500));

      await expect(supplier.getOffer('off_1')).rejects.toThrow(BadGatewayException);
    });
  });

  describe('suggestPlaces', () => {
    it('keeps airports and cities only', async () => {
      list.mockResolvedValue({
        data: [
          {
            type: 'airport',
            iata_code: 'CDG',
            name: 'Charles de Gaulle',
            city_name: 'Paris',
            iata_country_code: 'FR',
          },
          {
            type: 'city',
            iata_code: 'PAR',
            name: 'Paris',
            city_name: null,
            iata_country_code: 'FR',
          },
          {
            type: 'station',
            iata_code: 'XYZ',
            name: 'Somewhere',
            city_name: null,
            iata_country_code: 'FR',
          },
        ],
      });

      await expect(supplier.suggestPlaces('par')).resolves.toEqual([
        {
          type: 'airport',
          iataCode: 'CDG',
          name: 'Charles de Gaulle',
          cityName: 'Paris',
          countryCode: 'FR',
        },
        { type: 'city', iataCode: 'PAR', name: 'Paris', cityName: null, countryCode: 'FR' },
      ]);
    });
  });
});
