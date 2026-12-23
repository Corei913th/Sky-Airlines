import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import type { CabinClass, FlightOffer, FlightSlice } from '@sky-airlines/contracts';

export const CABIN_LABELS: Record<CabinClass, string> = {
  economy: 'Économique',
  premium_economy: 'Premium économique',
  business: 'Affaires',
  first: 'Première',
};

export const stopsOf = (offer: FlightOffer) =>
  Math.max(...offer.slices.map((slice) => slice.segments.length - 1));

export const durationOf = (offer: FlightOffer) =>
  offer.slices.reduce((sum, slice) => sum + slice.durationMinutes, 0);

export const priceOf = (offer: FlightOffer) => Number(offer.total.amount);

// The supplier gives local times without offset: the text already holds the airport's hour.
export const departureHourOf = (offer: FlightOffer) =>
  Number(offer.slices[0].departingAt.slice(11, 13));

export const carriersOf = (offer: FlightOffer) =>
  offer.slices.flatMap((slice) => slice.segments.map((segment) => segment.carrier.name));

export const formatDuration = (minutes: number) =>
  `${Math.floor(minutes / 60)} h ${(minutes % 60).toString().padStart(2, '0')}`;

export const formatTime = (iso: string) => iso.slice(11, 16);

export const formatDay = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString(INTL_LOCALES[pageLocale()], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export function daysLater({
  departingAt,
  arrivingAt,
}: Pick<FlightSlice, 'departingAt' | 'arrivingAt'>) {
  const day = (iso: string) => Date.parse(iso.slice(0, 10));
  return Math.round((day(arrivingAt) - day(departingAt)) / 86_400_000);
}
