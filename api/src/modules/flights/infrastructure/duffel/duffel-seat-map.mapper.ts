import type { Duffel } from '@duffel/api';
import type { CabinElement, SeatMap } from '../../domain/seat-map';
import { CabinElementType } from '@sky-airlines/contracts';

type DuffelSeatMap = Awaited<ReturnType<Duffel['seatMaps']['get']>>['data'][number];
type DuffelElement =
  DuffelSeatMap['cabins'][number]['rows'][number]['sections'][number]['elements'][number];

// Duffel's second kind of seat: sold under the same rules as the first.
const DUFFEL_RESTRICTED_SEAT = 'restricted_seat_general';

export function toSeatMap(map: DuffelSeatMap): SeatMap {
  return {
    segmentId: map.segment_id,
    cabins: map.cabins.map((cabin) => ({
      rows: cabin.rows.map((row) => ({
        sections: row.sections.map((section) => section.elements.map(toElement)),
      })),
    })),
  };
}

function toElement(element: DuffelElement): CabinElement {
  if (element.type !== CabinElementType.SEAT && element.type !== DUFFEL_RESTRICTED_SEAT) {
    return { type: element.type };
  }
  return {
    type: CabinElementType.SEAT,
    designator: element.designator,
    options: element.available_services.map((service) => ({
      serviceId: service.id,
      passengerId: service.passenger_id,
      price: { amount: service.total_amount, currency: service.total_currency },
    })),
  };
}
