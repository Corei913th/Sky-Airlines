import type {
  Airline as DuffelAirline,
  Offer,
  OfferSlice,
  OfferSliceSegment,
} from '@duffel/api/types';
import type { Airline, FlightOffer, FlightSegment, FlightSlice } from '../../domain/flight-offer';
import type { OfferDetail } from '../../domain/offer-detail';

type DuffelOffer = Omit<Offer, 'available_services'>;

export function toFlightOffer(offer: DuffelOffer): FlightOffer {
  return {
    id: offer.id,
    owner: toAirline(offer.owner),
    expiresAt: offer.expires_at,
    supplierTotal: { amount: offer.total_amount, currency: offer.total_currency },
    slices: offer.slices.map(toSlice),
  };
}

export function toOfferDetail(offer: DuffelOffer): OfferDetail {
  return {
    ...toFlightOffer(offer),
    base: { amount: offer.base_amount, currency: offer.base_currency },
    tax: offer.tax_amount
      ? { amount: offer.tax_amount, currency: offer.tax_currency ?? offer.total_currency }
      : null,
    // A passenger searched by age comes back with an age and no type.
    passengers: offer.passengers.map((p) => ({
      id: p.id,
      type: p.age === null ? (p.type ?? 'adult') : p.age < 2 ? 'infant_without_seat' : 'child',
      age: p.age,
    })),
    identityDocumentsRequired: offer.passenger_identity_documents_required,
  };
}

function toSlice(slice: OfferSlice): FlightSlice {
  const segments = slice.segments.map(toSegment);
  return {
    origin: slice.origin.iata_code ?? '',
    originName: slice.origin.name,
    destination: slice.destination.iata_code ?? '',
    destinationName: slice.destination.name,
    departingAt: segments[0].departingAt,
    arrivingAt: segments[segments.length - 1].arrivingAt,
    durationMinutes: toMinutes(slice.duration),
    segments,
  };
}

function toSegment(segment: OfferSliceSegment): FlightSegment {
  return {
    id: segment.id,
    origin: segment.origin.iata_code ?? '',
    originName: segment.origin.name,
    destination: segment.destination.iata_code ?? '',
    destinationName: segment.destination.name,
    departingAt: segment.departing_at,
    arrivingAt: segment.arriving_at,
    carrier: toAirline(segment.marketing_carrier),
    operatedBy: toAirline(segment.operating_carrier),
    flightNumber: `${segment.marketing_carrier.iata_code ?? ''}${segment.marketing_carrier_flight_number}`,
    fareBasis: segment.passengers[0]?.fare_basis_code,
    allowance: segment.passengers[0]?.baggages
      ?.map((bag) => `${bag.type}:${bag.quantity}`)
      .sort()
      .join(),
    aircraft: segment.aircraft?.name ?? null,
    cabinClass: segment.passengers[0]?.cabin_class ?? null,
    durationMinutes: toMinutes(segment.duration),
  };
}

function toAirline(airline: DuffelAirline): Airline {
  return { code: airline.iata_code ?? '', name: airline.name, logoUrl: airline.logo_symbol_url };
}

// ISO 8601 duration such as `PT2H26M` or `P1DT3H`; 0 when the supplier gives none.
function toMinutes(iso: string | null): number {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(iso ?? '');
  if (!match) return 0;
  const [, days = '0', hours = '0', minutes = '0'] = match;
  return Number(days) * 1440 + Number(hours) * 60 + Number(minutes);
}
