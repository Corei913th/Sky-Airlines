import type { FlightOffer } from './flight-offer';
import type { FlightOrder, NewFlightOrder } from './flight-order';
import type { OfferDetail } from './offer-detail';
import type { Place } from './place';
import type { FlightSearchCriteria } from './search-criteria';
import type { SeatMap } from './seat-map';

/** Where flights come from. The application never sees which supplier answers. */
export abstract class FlightSupplier {
  /**
   * Searches the offers matching the criteria, at the supplier's own price (no platform fee).
   *
   * @param criteria Route, dates, passengers and cabin.
   * @returns {Promise<FlightOffer[]>} The offers the supplier returned, in no particular order.
   */
  abstract search(criteria: FlightSearchCriteria): Promise<FlightOffer[]>;

  /**
   * Reads one offer again, to book it.
   *
   * @param id The supplier's offer identifier.
   * @returns {Promise<OfferDetail>} The offer with its current price and its passenger slots.
   * @throws {GoneException} When the offer is unknown or has expired.
   */
  abstract getOffer(id: string): Promise<OfferDetail>;

  /**
   * Reads the planes of an offer, one per segment.
   *
   * @param offerId The supplier's offer identifier.
   * @returns {Promise<SeatMap[]>} Empty when the airline gives no seat map.
   * @throws {GoneException} When the offer is unknown or has expired.
   */
  abstract getSeatMaps(offerId: string): Promise<SeatMap[]>;

  /**
   * Buys the offer for real: the supplier is paid and the tickets are issued.
   *
   * @param order The offer, its price and the people who fly.
   * @returns {Promise<FlightOrder>} The supplier's order.
   * @throws {GoneException} When the offer is unknown or has expired: nothing was bought.
   * @throws {UnprocessableEntityException} When the supplier refuses the order (price changed, invalid passenger): nothing was bought.
   * @throws {BadGatewayException} When the outcome is unknown: the order may exist.
   */
  abstract createOrder(order: NewFlightOrder): Promise<FlightOrder>;

  /**
   * Looks for the order already bought for a booking, after {@link createOrder} ended with an unknown outcome. Buys nothing.
   *
   * @param bookingId Ours, as sent with the order.
   * @param lastName One traveller's last name, to narrow the search.
   * @returns {Promise<FlightOrder | null>} The order, or `null` when the supplier shows none: it may still appear later.
   * @throws {BadGatewayException} When the supplier cannot be asked.
   */
  abstract findOrder(bookingId: string, lastName: string): Promise<FlightOrder | null>;

  /**
   * Looks up airports and cities by name or code.
   *
   * @param query Free text typed by the traveller.
   * @returns {Promise<Place[]>} The matching airports and cities.
   */
  abstract suggestPlaces(query: string): Promise<Place[]>;
}
