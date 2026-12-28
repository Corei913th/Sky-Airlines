import { ERROR_CODE } from '@sky-airlines/contracts';
import { DuffelError } from '@duffel/api';
import type { Duffel } from '@duffel/api';
import {
  BadGatewayException,
  GoneException,
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { LoggerService } from '@/infrastructure/logger/logger';
import { DUFFEL_CLIENT } from '@/infrastructure/duffel/duffel.client';
import type { SupplierBaggage } from '../../domain/baggage';
import type { FlightCancellation } from '../../domain/flight-cancellation';
import type { FlightOffer } from '../../domain/flight-offer';
import type { FlightOrder, NewFlightOrder } from '../../domain/flight-order';
import { FlightSupplier } from '../../domain/flight-supplier';
import type { OfferDetail } from '../../domain/offer-detail';
import type { Place } from '../../domain/place';
import type { FlightSearchCriteria } from '../../domain/search-criteria';
import type { SeatMap } from '../../domain/seat-map';
import { toSupplierBaggage } from './duffel-baggage.mapper';
import { toCancellation } from './duffel-cancellation.mapper';
import { toFlightOffer, toOfferDetail } from './duffel-offer.mapper';
import { toDuffelOrder, toFlightOrder } from './duffel-order.mapper';
import { toSeatMap } from './duffel-seat-map.mapper';
import { PlaceType } from '@sky-airlines/contracts';

// Bounds how long one search can take: Duffel would otherwise wait for its slowest airline.
const SUPPLIER_TIMEOUT_MS = 10_000;
const OFFER_GONE = 'This offer is no longer available';
// Duffel's own code for an offer that expired or was taken, sometimes sent with a 422 instead of a 404.
const OFFER_GONE_CODE = 'offer_no_longer_available';
// Some airlines refuse instead of answering an empty list.
const NO_SEAT_MAP_CODE = 'seat_map_unavailable';

function hasCode(error: unknown, code: string): boolean {
  return error instanceof DuffelError && error.errors.some((e) => e.code === code);
}

function assertStillSold(expiresAt: string): void {
  if (new Date(expiresAt) <= new Date())
    throw new GoneException({ message: OFFER_GONE, data: { code: 'OFFER_GONE' } });
}

@Injectable()
export class DuffelFlightSupplier extends FlightSupplier {
  constructor(
    @Inject(DUFFEL_CLIENT) private readonly duffel: Duffel,
    private readonly logger: LoggerService,
  ) {
    super();
  }

  async search(c: FlightSearchCriteria): Promise<FlightOffer[]> {
    const slice = (origin: string, destination: string, departure_date: string) => ({
      origin,
      destination,
      departure_date,
      departure_time: null,
      arrival_time: null,
    });
    const slices = [slice(c.origin, c.destination, c.departureDate)];
    if (c.returnDate) slices.push(slice(c.destination, c.origin, c.returnDate));
    const adults = Array.from({ length: c.adults }, () => ({ type: 'adult' as const }));
    const children = c.childAges.map((age) => ({ age }));

    const { data } = await this.call(() =>
      this.duffel.offerRequests.create({
        slices,
        passengers: [...adults, ...children],
        cabin_class: c.cabinClass,
        max_connections: c.maxConnections,
        return_offers: true,
        supplier_timeout: SUPPLIER_TIMEOUT_MS,
      }),
    );
    return data.offers.map(toFlightOffer);
  }

  async getOffer(id: string): Promise<OfferDetail> {
    const { data } = await this.call(() => this.duffel.offers.get(id));
    assertStillSold(data.expires_at);
    return toOfferDetail(data);
  }

  async getBaggage(offerId: string): Promise<SupplierBaggage> {
    const { data } = await this.call(() =>
      this.duffel.offers.get(offerId, { return_available_services: true }),
    );
    assertStillSold(data.expires_at);
    return toSupplierBaggage(data);
  }

  async getSeatMaps(offerId: string): Promise<SeatMap[]> {
    const { data } = await this.call(() =>
      this.duffel.seatMaps.get({ offer_id: offerId }).catch((error: unknown) => {
        if (hasCode(error, NO_SEAT_MAP_CODE)) return { data: [] };
        throw error;
      }),
    );
    return data.map(toSeatMap);
  }

  async createOrder(order: NewFlightOrder): Promise<FlightOrder> {
    const { data } = await this.call(() => this.duffel.orders.create(toDuffelOrder(order)), {
      bookingId: order.bookingId,
    });
    return toFlightOrder(data);
  }

  // Duffel cannot filter on metadata: it narrows by name, and our booking id, sent with the order, picks the one.
  async findOrder(bookingId: string, lastName: string): Promise<FlightOrder | null> {
    return this.call(
      async () => {
        const orders = this.duffel.orders.listWithGenerator({ 'passenger_name[]': [lastName] });
        for await (const { data } of orders) {
          if (data.metadata?.booking_id === bookingId && !data.cancelled_at)
            return toFlightOrder(data);
        }
        return null;
      },
      { bookingId },
    );
  }

  async quoteCancellation(orderId: string): Promise<FlightCancellation> {
    const request = () => this.duffel.orderCancellations.create({ order_id: orderId });
    return toCancellation(await this.call(request));
  }

  async getCancellation(cancellationId: string): Promise<FlightCancellation> {
    return toCancellation(
      await this.call(() => this.duffel.orderCancellations.get(cancellationId)),
    );
  }

  async confirmCancellation(cancellationId: string): Promise<FlightCancellation> {
    const request = () => this.duffel.orderCancellations.confirm(cancellationId);
    return toCancellation(await this.call(request));
  }

  async suggestPlaces(query: string): Promise<Place[]> {
    const { data } = await this.call(() => this.duffel.suggestions.list({ query }));

    return data.flatMap((place) =>
      place.type === PlaceType.AIRPORT || place.type === PlaceType.CITY
        ? [
            {
              type: place.type,
              iataCode: place.iata_code,
              name: place.name,
              cityName: place.city_name,
              countryCode: place.iata_country_code,
            },
          ]
        : [],
    );
  }

  // An unknown offer is a 410 and a request the supplier rejects as invalid (400, 422) a 422: nothing happened either way.
  // Whatever else goes wrong (401, 429, 5xx, timeout) is one 502, and the log keeps the cause.
  private async call<T>(request: () => Promise<T>, context?: { bookingId: string }): Promise<T> {
    try {
      return await request();
    } catch (error) {
      const status = error instanceof DuffelError ? error.meta.status : null;
      const codes = error instanceof DuffelError ? error.errors.map((e) => e.code) : [];
      if (status === 404 || codes.includes(OFFER_GONE_CODE))
        throw new GoneException({ message: OFFER_GONE, data: { code: 'OFFER_GONE' } });

      this.logger.error(
        'Flight supplier request failed',
        error instanceof Error ? error.stack : undefined,
        {
          cause: error instanceof Error ? error.message : String(error),
          status,
          codes,
          ...context,
        },
      );
      if (status === 400 || status === 422) {
        throw new UnprocessableEntityException({
          message: 'The flight supplier refused the request',
          data: { code: ERROR_CODE.SUPPLIER_REFUSED },
        });
      }
      throw new BadGatewayException({
        message: 'Flight supplier unavailable',
        data: { code: ERROR_CODE.SUPPLIER_UNAVAILABLE },
      });
    }
  }
}
