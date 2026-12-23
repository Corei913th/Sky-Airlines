import { pageLocale } from '@/lib/i18n/page-locale';
import { format, parseISO } from 'date-fns';
import { enGB, fr } from 'date-fns/locale';
import type { Booking } from '@sky-airlines/contracts';
import { AIRPORTS } from '@/constants/airports';
import { findDestination } from '@/components/flight/find-destination';

const ONE_WAY_SLICE_COUNT = 1;
// date-fns pattern, e.g. "26 déc."
const DAY_FORMAT = 'd MMM';

const cityOf = (iataCode: string, fallback: string) =>
  AIRPORTS.find((airport) => airport.iataCode === iataCode)?.cityName ??
  findDestination(iataCode)?.city ??
  fallback;

const dayOf = (iso: string) =>
  format(parseISO(iso.slice(0, 10)), DAY_FORMAT, { locale: pageLocale() === 'en' ? enGB : fr });

export function tripRoute({ slices }: Booking) {
  const [outbound] = slices;
  const returnSlice = slices[slices.length - 1];
  const roundTrip = slices.length > ONE_WAY_SLICE_COUNT;
  const days = roundTrip
    ? `${dayOf(outbound.departingAt)} – ${dayOf(returnSlice.departingAt)}`
    : dayOf(outbound.departingAt);

  return {
    origin: cityOf(outbound.origin, outbound.originName),
    destination: cityOf(outbound.destination, outbound.destinationName),
    roundTrip,
    days,
    airline: outbound.segments[0].carrier,
    destinationPhoto: findDestination(outbound.destination)?.photo,
  };
}
