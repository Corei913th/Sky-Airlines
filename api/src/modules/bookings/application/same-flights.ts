import type { FlightOffer } from '../../flights/domain/flight-offer';

/** Whether two offers sell the same flights at the same fare, whatever their identifiers and prices. */
export function sameFlights(one: FlightOffer, other: FlightOffer): boolean {
  return fingerprint(one) === fingerprint(other);
}

const fingerprint = ({ owner, slices }: FlightOffer) =>
  JSON.stringify([
    owner.code,
    slices.map((slice) =>
      slice.segments.map((s) => [
        s.flightNumber,
        s.departingAt,
        s.arrivingAt,
        s.cabinClass,
        s.fareBasis,
        s.allowance,
      ]),
    ),
  ]);
