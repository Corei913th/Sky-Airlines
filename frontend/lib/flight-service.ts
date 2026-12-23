import type {
  FlightOffer,
  FlightOfferDetail,
  Place,
  SearchFlightsDto,
  SeatMap,
} from '@sky-airlines/contracts';
import { apiClient } from './api-client';
import { unwrap } from './api-error';
import { FLIGHTS_ROUTES } from '@/constants/api-routes';

/** The only place that calls `/flights/*` directly — see `auth-service.ts` for the same pattern. */
export const flightService = {
  search(dto: SearchFlightsDto) {
    return unwrap<FlightOffer[]>(apiClient.post(FLIGHTS_ROUTES.search, dto));
  },

  getOffer(id: string) {
    return unwrap<FlightOfferDetail>(apiClient.get(FLIGHTS_ROUTES.offer(id)));
  },

  getSeatMaps(offerId: string) {
    return unwrap<SeatMap[]>(apiClient.get(FLIGHTS_ROUTES.seatMaps(offerId)));
  },

  searchPlaces(query: string) {
    return unwrap<Place[]>(apiClient.get(FLIGHTS_ROUTES.places, { params: { query } }));
  },
};
