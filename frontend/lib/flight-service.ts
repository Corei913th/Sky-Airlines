import type {
  FlightOffer,
  FlightOfferDetail,
  OfferBaggage,
  Place,
  SearchFlightsDto,
  SeatMap,
} from '@sky-airlines/contracts';
import { apiClient } from './api-client';
import { unwrap } from './api-error';
import { FLIGHTS_ROUTES } from '@/constants/api-routes';

// Airlines take up to 20 s for a group; past this the traveller gets an error and a retry button.
const SEARCH_TIMEOUT_MS = 60_000;

/** The only place that calls `/flights/*` directly — see `auth-service.ts` for the same pattern. */
export const flightService = {
  search(dto: SearchFlightsDto) {
    return unwrap<FlightOffer[]>(
      apiClient.post(FLIGHTS_ROUTES.search, dto, { timeout: SEARCH_TIMEOUT_MS }),
    );
  },

  getOffer(id: string) {
    return unwrap<FlightOfferDetail>(apiClient.get(FLIGHTS_ROUTES.offer(id)));
  },

  getSeatMaps(offerId: string) {
    return unwrap<SeatMap[]>(apiClient.get(FLIGHTS_ROUTES.seatMaps(offerId)));
  },

  getBaggage(offerId: string) {
    return unwrap<OfferBaggage>(apiClient.get(FLIGHTS_ROUTES.baggage(offerId)));
  },

  searchPlaces(query: string) {
    return unwrap<Place[]>(apiClient.get(FLIGHTS_ROUTES.places, { params: { query } }));
  },
};
