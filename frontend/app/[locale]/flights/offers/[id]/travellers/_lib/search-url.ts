import {
  PassengerSlotType,
  type FlightOffer,
  type OfferPassengerSlot,
} from '@sky-airlines/contracts';
import { ROUTES } from '@/constants/routes';

type OfferToSearch = Pick<FlightOffer, 'slices'> & { passengers?: OfferPassengerSlot[] };

/** The flights page address that reruns the search this offer came from. */
export function searchUrl({ slices, passengers = [] }: OfferToSearch) {
  const [outbound, inbound] = slices;
  const children = passengers.filter((slot) => slot.type !== PassengerSlotType.ADULT);
  const params = new URLSearchParams({
    origin: outbound.origin,
    destination: outbound.destination,
    departureDate: outbound.departingAt.slice(0, 10),
  });
  if (inbound) params.set('returnDate', inbound.departingAt.slice(0, 10));
  params.set('adults', String(passengers.length - children.length || 1));
  if (children.length) params.set('childAges', children.map((slot) => slot.age ?? 0).join(','));
  params.set('cabinClass', outbound.segments[0]?.cabinClass ?? 'economy');
  return `${ROUTES.flights}?${params}`;
}
