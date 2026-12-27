import type { OfferDetail } from '../../flights/domain/offer-detail';
import type { SeatMap } from '../../flights/domain/seat-map';
import { findSeat } from './find-seat';

interface OfferSeats {
  offer: OfferDetail;
  maps: SeatMap[];
}

/**
 * Carries seats chosen on one offer over to another offer of the same flights, by segment position and seat number.
 *
 * @param chosen The offer the seats were chosen on, with its maps.
 * @param copy The offer they are wanted on, with its maps.
 * @param requested Each chosen service with the passenger slot of the copy it is for.
 * @returns The same requests with the copy's services; a seat the copy does not sell gets an empty service.
 */
export function translateSeats(
  chosen: OfferSeats,
  copy: OfferSeats,
  requested: Array<{ offerPassengerId: string; serviceId: string }>,
) {
  const from = segmentIds(chosen.offer);
  const to = segmentIds(copy.offer);
  return requested.map(({ offerPassengerId, serviceId }) => {
    const old = findSeat(chosen.maps, (seat) =>
      seat.options.some((o) => o.serviceId === serviceId),
    );
    const segmentId = old && to[from.indexOf(old.segmentId)];
    const found = findSeat(
      copy.maps,
      (seat, id) => id === segmentId && seat.designator === old?.seat.designator,
    );
    const option = found?.seat.options.find((o) => o.passengerId === offerPassengerId);
    return { offerPassengerId, serviceId: option?.serviceId ?? '' };
  });
}

const segmentIds = ({ slices }: OfferDetail) =>
  slices.flatMap((slice) => slice.segments.map((segment) => segment.id));
