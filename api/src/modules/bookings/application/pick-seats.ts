import { ConflictException } from '@nestjs/common';
import { customerPrice } from '../../flights/application/customer-price';
import type { Seat, SeatMap } from '../../flights/domain/seat-map';
import type { BookedSeat } from '../domain/booking';
import { CabinElementType } from '@sky-airlines/contracts';

/**
 * Checks the seats asked for against the airline's current maps, and prices them from those maps.
 *
 * @param maps The seat maps just read from the supplier.
 * @param requested Each chosen service with the offer passenger slot it is for.
 * @param currency The supplier's currency for this offer.
 * @returns {BookedSeat[]} One entry per request.
 * @throws {ConflictException} When a seat is gone, is another passenger's, or a passenger or seat is used twice on a flight.
 */
export function pickSeats(
  maps: SeatMap[],
  requested: Array<{ offerPassengerId: string; serviceId: string }>,
  currency: string,
): BookedSeat[] {
  const taken = new Set<string>();
  return requested.map(({ offerPassengerId, serviceId }) => {
    const found = findSeat(maps, serviceId);
    if (
      !found ||
      found.option.passengerId !== offerPassengerId ||
      found.option.price.currency !== currency
    ) {
      throw unavailable();
    }
    const { segmentId, seat, option } = found;
    for (const key of [`${segmentId}:${seat.designator}`, `${segmentId}:${offerPassengerId}`]) {
      if (taken.has(key)) throw unavailable();
      taken.add(key);
    }
    return {
      serviceId,
      segmentId,
      offerPassengerId,
      designator: seat.designator,
      supplierPrice: option.price,
      price: customerPrice(option.price).total,
    };
  });
}

function findSeat(maps: SeatMap[], serviceId: string) {
  for (const { segmentId, cabins } of maps) {
    const elements = cabins.flatMap((c) => c.rows.flatMap((r) => r.sections.flat()));
    for (const seat of elements.filter((e): e is Seat => e.type === CabinElementType.SEAT)) {
      const option = seat.options.find((o) => o.serviceId === serviceId);
      if (option) return { segmentId, seat, option };
    }
  }
  return undefined;
}

const unavailable = () =>
  new ConflictException({
    message: 'A chosen seat is no longer available',
    data: { code: 'SEAT_UNAVAILABLE' },
  });
