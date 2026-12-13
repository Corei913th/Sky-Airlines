
export enum TravelClass {
  ECONOMY = 'ECONOMY',
  PREMIUM = 'PREMIUM',
  BUSINESS = 'BUSINESS',
  FIRST = 'FIRST',
}

export enum TripType {
  ROUND_TRIP = 'ROUND_TRIP',
  ONE_WAY = 'ONE_WAY',
  MULTI_CITY = 'MULTI_CITY',
}

export interface City {
  type: "CITY";
  iataCode: string;
  name: string;
  country: string;
}

export interface Airport {
  type: "AIRPORT";
  iataCode: string;
  name: string;
  cityName: string;
  country: string;
}


export interface CacheFlightResult {
  data: any;
  timestamp: number;
  ttl: number;
}

export interface SearchResult {
  success: boolean;
  data?: any;
  error?: string;
  cached?: boolean;
  executionTime: number;
}

export interface FlightOfferSnapshot {
  type: string;
  id: string;
  itineraries: Array<{
    duration: string;
    segments: Array<{
      departure: { iataCode: string; at: string };
      arrival: { iataCode: string; at: string };
      carrierCode: string;
      number: string;
      aircraft: { code: string };
      operating?: { carrierCode: string };
      duration: string;
      id: string;
      numberOfStops: number;
      blacklistedInEU: boolean;
    }>;
  }>;
  price: {
    base: string;
    fees: Array<{ type: string; amount: string }>;
    total: string;
    currency: string;
    grandTotal: string;
  };
  pricingOptions: {
    fareType: string[];
    includedCheckedBagsOnly: boolean;
  };
  validatingAirlineCodes: string[];
  travelerPricings: Array<{
    price: { base: string; total: string; currency: string };
    fareOption: string;
    travelerId: string;
    travelerType: string;
    fareDetailsBySegment: Array<{
      cabin: string;
      class: string;
      fareBasis: string;
      segmentId: string;
    }>;
  }>;
  lastTicketingDate: string;
  lastTicketingDateTime: string;
  numberOfBookableSeats: number;
  instantTicketingRequired: boolean;
  isUpsellOffer: boolean;
  nonHomogeneous: boolean;
  oneWay: boolean;
  source: string;
}

export interface FlightSearchParams {
  originLocationCode: string;
  destinationLocationCode: string;
  departureDate: string;
  returnDate?: string;
  adults?: number;
  children?: number;
  infants?: number;
  travelClass?: TravelClass;
  nonStop?: boolean;
  max?: number;
  [key: string]: any; // pour d’autres paramètres optionnels
}

// -------------------------
// STRUCTURE DU VOL
// -------------------------

export interface FlightOffer {
  type: string;
  id: string;
  source: string;
  instantTicketingRequired: boolean;
  nonHomogeneous: boolean;
  oneWay: boolean;
  isUpsellOffer: boolean;
  lastTicketingDate: string;
  lastTicketingDateTime: string;
  numberOfBookableSeats: number;
  itineraries: Itinerary[];
  price: Price;
  pricingOptions: PricingOptions;
  validatingAirlineCodes: string[];
  travelerPricings: TravelerPricing[];
}

export interface Itinerary {
  duration: string;
  segments: Segment[];
}

export interface Segment {
  departure: {
    iataCode: string;
    at: string;
    terminal?: string;
  };
  arrival: {
    iataCode: string;
    at: string;
    terminal?: string;
  };
  carrierCode: string;
  number: string;
  aircraft: {
    code: string;
  };
  operating?: {
    carrierCode: string;
  };
  duration: string;
  stops?: Stop[];
  id: string;
  numberOfStops: number;
  blacklistedInEU: boolean;
}

export interface Stop {
  iataCode: string;
  duration: string;
  arrivalAt: string;
  departureAt: string;
}

export interface Price {
  currency: string;
  total: string;
  base: string;
  fees: Fee[];
  grandTotal: string;
}

export interface Fee {
  amount: string;
  type: string;
}

export interface PricingOptions {
  fareType: string[];
  includedCheckedBagsOnly: boolean;
}

export interface TravelerPricing {
  travelerId: string;
  fareOption: string;
  travelerType: string;
  price: {
    currency: string;
    total: string;
    base: string;
  };
  fareDetailsBySegment: FareDetail[];
}

export interface FareDetail {
  segmentId: string;
  cabin: string;
  fareBasis: string;
  class: string;
  includedCheckedBags?: {
    quantity: number;
  };
}
