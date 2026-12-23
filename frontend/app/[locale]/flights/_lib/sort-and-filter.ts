import type { FlightOffer } from '@sky-airlines/contracts';
import { carriersOf, departureHourOf, durationOf, priceOf, stopsOf } from './offer-facts';

export const SORTS = ['best', 'price', 'duration'] as const;
export type Sort = (typeof SORTS)[number];

export const PERIODS = {
  morning: { label: 'Matin (5 h – 12 h)', from: 5, to: 12 },
  afternoon: { label: 'Après-midi (12 h – 18 h)', from: 12, to: 18 },
  evening: { label: 'Soir et nuit (18 h – 5 h)', from: 18, to: 29 },
} as const;
export type Period = keyof typeof PERIODS;

export interface Filters {
  maxStops: number | null;
  airlines: string[];
  periods: Period[];
  mobileMoney: boolean;
}

function departsIn(offer: FlightOffer, period: Period) {
  const hour = departureHourOf(offer);
  const { from, to } = PERIODS[period];
  return (hour >= from && hour < to) || hour + 24 < to;
}

export function filterOffers(offers: FlightOffer[], filters: Filters) {
  const { maxStops, airlines, periods, mobileMoney } = filters;
  return offers.filter(
    (offer) =>
      (!mobileMoney || offer.payableByMobileMoney) &&
      (maxStops === null || stopsOf(offer) <= maxStops) &&
      (airlines.length === 0 || carriersOf(offer).some((name) => airlines.includes(name))) &&
      (periods.length === 0 || periods.some((period) => departsIn(offer, period))),
  );
}

// "Best" balances price and time: each is measured against the best of the list.
export function sortOffers(offers: FlightOffer[], sort: Sort) {
  const cheapest = Math.min(...offers.map(priceOf));
  const fastest = Math.min(...offers.map(durationOf));
  const score = {
    price: priceOf,
    duration: durationOf,
    best: (offer: FlightOffer) => priceOf(offer) / cheapest + durationOf(offer) / fastest,
  }[sort];
  // Equal durations are common: the cheaper one comes first.
  return [...offers].sort((a, b) => score(a) - score(b) || priceOf(a) - priceOf(b));
}
