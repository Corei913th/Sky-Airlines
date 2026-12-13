import { FlightOffer, Itinerary, Segment, Price, PricingOptions, TravelerPricing } from "../types/flight.type";

// Minimal helpers to build typed segments
const seg = (id: string, dep: Partial<Segment["departure"]> & { iataCode: string; at: string }, arr: Partial<Segment["arrival"]> & { iataCode: string; at: string }, carrierCode: string, number: string, duration: string, numberOfStops = 0): Segment => ({
  id,
  departure: { iataCode: dep.iataCode, at: dep.at, terminal: dep.terminal },
  arrival: { iataCode: arr.iataCode, at: arr.at, terminal: arr.terminal },
  carrierCode,
  number,
  aircraft: { code: "320" },
  duration,
  numberOfStops,
  blacklistedInEU: false,
});

const itinerary = (duration: string, segments: Segment[]): Itinerary => ({ duration, segments });

const price = (total: string, currency = "EUR"): Price => ({
  currency,
  total,
  base: (Number(total) * 0.85).toFixed(2),
  fees: [{ amount: (Number(total) * 0.03).toFixed(2), type: "SERVICE" }],
  grandTotal: total,
});

const pricingOptions = (): PricingOptions => ({ fareType: ["PUBLISHED"], includedCheckedBagsOnly: true });

const travelerPricing = (id: string, total: string, currency = "EUR"): TravelerPricing => ({
  travelerId: id,
  fareOption: "STANDARD",
  travelerType: "ADULT",
  price: { total, base: (Number(total) * 0.85).toFixed(2), currency },
  fareDetailsBySegment: [],
});

export const mockFlightOffers: FlightOffer[] = [
  {
    type: "flight-offer",
    id: "FO1",
    source: "GDS",
    instantTicketingRequired: false,
    nonHomogeneous: false,
    oneWay: true,
    isUpsellOffer: false,
    lastTicketingDate: "2025-12-01",
    lastTicketingDateTime: "2025-12-01T23:59:59",
    numberOfBookableSeats: 9,
    itineraries: [
      itinerary("PT17H25M", [
        seg("S1", { iataCode: "DLA", at: "2025-12-04T06:30:00" }, { iataCode: "CMN", at: "2025-12-04T12:00:00" }, "AT", "509", "PT5H30M"),
        seg("S2", { iataCode: "CMN", at: "2025-12-04T15:50:00" }, { iataCode: "JFK", at: "2025-12-04T17:55:00" }, "AT", "200", "PT8H05M"),
      ]),
    ],
    price: price("618.00"),
    pricingOptions: pricingOptions(),
    validatingAirlineCodes: ["AT"],
    travelerPricings: [travelerPricing("1", "618.00")],
  },
  {
    type: "flight-offer",
    id: "FO2",
    source: "GDS",
    instantTicketingRequired: false,
    nonHomogeneous: false,
    oneWay: true,
    isUpsellOffer: false,
    lastTicketingDate: "2025-12-01",
    lastTicketingDateTime: "2025-12-01T23:59:59",
    numberOfBookableSeats: 6,
    itineraries: [
      itinerary("PT26H50M", [
        seg("S3", { iataCode: "DLA", at: "2025-12-04T14:50:00" }, { iataCode: "CAI", at: "2025-12-04T21:10:00" }, "MS", "880", "PT6H20M"),
        seg("S4", { iataCode: "CAI", at: "2025-12-05T02:30:00" }, { iataCode: "JFK", at: "2025-12-05T11:40:00" }, "MS", "985", "PT9H10M"),
      ]),
    ],
    price: price("696.00"),
    pricingOptions: pricingOptions(),
    validatingAirlineCodes: ["MS"],
    travelerPricings: [travelerPricing("1", "696.00")],
  },
  {
    type: "flight-offer",
    id: "FO3",
    source: "GDS",
    instantTicketingRequired: false,
    nonHomogeneous: false,
    oneWay: true,
    isUpsellOffer: false,
    lastTicketingDate: "2025-12-01",
    lastTicketingDateTime: "2025-12-01T23:59:59",
    numberOfBookableSeats: 4,
    itineraries: [
      itinerary("PT15H55M", [
        seg("S5", { iataCode: "DLA", at: "2025-12-04T09:00:00" }, { iataCode: "NSL", at: "2025-12-04T11:30:00" }, "ET", "907", "PT2H30M"),
        seg("S6", { iataCode: "NSL", at: "2025-12-04T13:00:00" }, { iataCode: "ABJ", at: "2025-12-04T14:30:00" }, "ET", "331", "PT1H30M"),
        seg("S7", { iataCode: "ABJ", at: "2025-12-04T16:00:00" }, { iataCode: "JFK", at: "2025-12-04T18:55:00" }, "ET", "509", "PT6H55M"),
      ]),
    ],
    price: price("983.00"),
    pricingOptions: pricingOptions(),
    validatingAirlineCodes: ["ET"],
    travelerPricings: [travelerPricing("1", "983.00")],
  },
];

export type ProviderMock = {
  id: string;
  name: string;
  logo: string;
  price: number;
  rating: number;
  reviews: number;
  recommended?: boolean;
  support247?: boolean;
  chatSupport?: boolean;
  direct?: boolean;
};

export const mockProviders: ProviderMock[] = [
  { id: "1", name: "lastminute.com", logo: "🎫", price: 618, rating: 4.6, reviews: 911, recommended: true },
  { id: "2", name: "lol.travel", logo: "✈️", price: 619, rating: 4.0, reviews: 311 },
  { id: "3", name: "Opodo", logo: "🎯", price: 633, rating: 2.9, reviews: 493, support247: true },
  { id: "4", name: "Booking.com", logo: "🏨", price: 640, rating: 4.9, reviews: 1815, recommended: true, chatSupport: true },
  { id: "5", name: "Royal Air Maroc", logo: "🇲🇦", price: 658, rating: 4.7, reviews: 46, direct: true },
];
