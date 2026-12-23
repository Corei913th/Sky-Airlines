import type { Duffel } from '@duffel/api';
import type { CabinElement, SeatMap } from '../../domain/seat-map';

type DuffelSeatMap = Awaited<ReturnType<Duffel['seatMaps']['get']>>['data'][number];
type DuffelElement =
  DuffelSeatMap['cabins'][number]['rows'][number]['sections'][number]['elements'][number];

export function toSeatMap(map: DuffelSeatMap): SeatMap {
  return {
    segmentId: map.segment_id,
    sliceId: map.slice_id,
    cabins: map.cabins.map((cabin) => ({
      deck: cabin.deck,
      aisles: cabin.aisles,
      rows: cabin.rows.map((row) => ({
        sections: row.sections.map((section) => section.elements.map(toElement)),
      })),
    })),
  };
}

function toElement(element: DuffelElement): CabinElement {
  if (element.type !== 'seat' && element.type !== 'restricted_seat_general') {
    return { type: element.type };
  }
  return {
    type: 'seat',
    designator: element.designator,
    options: element.available_services.map((service) => ({
      serviceId: service.id,
      passengerId: service.passenger_id,
      price: { amount: service.total_amount, currency: service.total_currency },
    })),
  };
}
