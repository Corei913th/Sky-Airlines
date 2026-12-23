import type { Booking } from '@sky-airlines/contracts';
import { AIRPORTS } from '@/constants/airports';
import { findDestination } from '@/components/flight/find-destination';

const ONE_WAY_SLICE_COUNT = 1;

const cityOf = (iataCode: string, fallback: string) =>
  AIRPORTS.find((airport) => airport.iataCode === iataCode)?.cityName ??
  findDestination(iataCode)?.city ??
  fallback;

export function tripRoute({ slices }: Booking) {
  const [outbound] = slices;
  const roundTrip = slices.length > ONE_WAY_SLICE_COUNT;

  return {
    origin: cityOf(outbound.origin, outbound.originName),
    destination: cityOf(outbound.destination, outbound.destinationName),
    roundTrip,
    airline: outbound.segments[0].carrier,
    destinationPhoto: findDestination(outbound.destination)?.photo,
  };
}
