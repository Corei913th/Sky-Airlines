import type { Seat, SeatMap } from '../../flights/domain/seat-map';
import { CabinElementType } from '@sky-airlines/contracts';

/** The first seat of the maps that matches, with its segment. */
export function findSeat(maps: SeatMap[], matches: (seat: Seat, segmentId: string) => boolean) {
  for (const { segmentId, cabins } of maps) {
    const elements = cabins.flatMap((c) => c.rows.flatMap((r) => r.sections.flat()));
    const seat = elements
      .filter((e): e is Seat => e.type === CabinElementType.SEAT)
      .find((e) => matches(e, segmentId));
    if (seat) return { segmentId, seat };
  }
  return undefined;
}
