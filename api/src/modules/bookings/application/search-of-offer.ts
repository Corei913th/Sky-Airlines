import type { OfferDetail } from '../../flights/domain/offer-detail';
import { CABIN_CLASSES } from '../../flights/domain/search-criteria';
import type { FlightSearchCriteria } from '../../flights/domain/search-criteria';
import { PassengerSlotType } from '@sky-airlines/contracts';

/** The search that finds the flights of an offer again, with the same passengers. */
export function searchOf({ slices, passengers }: OfferDetail): FlightSearchCriteria {
  const [outbound, inbound] = slices;
  const children = passengers.filter((p) => p.type !== PassengerSlotType.ADULT);
  // Left out, the supplier allows one connection only.
  const connections = Math.max(...slices.map((slice) => slice.segments.length - 1));
  // A business trip may have an economy leg: the highest cabin flown is the one that was searched.
  const cabins = slices.flatMap((slice) => slice.segments.map((segment) => segment.cabinClass));
  return {
    origin: outbound.origin,
    destination: outbound.destination,
    departureDate: outbound.departingAt.slice(0, 10),
    returnDate: inbound?.departingAt.slice(0, 10),
    adults: passengers.length - children.length,
    childAges: children.map((child) => child.age ?? 0),
    cabinClass: [...CABIN_CLASSES].reverse().find((c) => cabins.includes(c)) ?? 'economy',
    maxConnections: Math.min(connections, 2) as 0 | 1 | 2,
  };
}
