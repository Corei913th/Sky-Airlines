/** The values are the supplier's own, so they travel unchanged through the API, the cache and Duffel. */
export const CABIN_CLASSES = ['economy', 'premium_economy', 'business', 'first'] as const;
export type CabinClass = (typeof CABIN_CLASSES)[number];

export interface FlightSearchCriteria {
  /** IATA code of an airport or a city. */
  origin: string;
  destination: string;
  /** `YYYY-MM-DD`. */
  departureDate: string;
  returnDate?: string;
  adults: number;
  /** Ages of the passengers under 18; under 2 travels as an infant. */
  childAges: number[];
  cabinClass: CabinClass;
  maxConnections?: 0 | 1 | 2;
}
