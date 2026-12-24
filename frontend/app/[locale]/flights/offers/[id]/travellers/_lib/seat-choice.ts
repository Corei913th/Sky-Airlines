import {
  CabinElementType,
  type Seat,
  type SeatMap,
  type SeatOption,
} from '@sky-airlines/contracts';

// A choice is the list of chosen service ids: each one already names a seat, a passenger and a flight.
export const seatsOf = (map: SeatMap): Seat[] =>
  map.cabins
    .flatMap((cabin) => cabin.rows.flatMap((row) => row.sections.flat()))
    .filter((element): element is Seat => element.type === CabinElementType.SEAT);

export const chosenOptions = (maps: SeatMap[], chosen: string[]): SeatOption[] =>
  maps
    .flatMap((map) => seatsOf(map).flatMap((seat) => seat.options))
    .filter((option) => chosen.includes(option.serviceId));

export const holderOf = (seat: Seat, chosen: string[]) =>
  seat.options.find((option) => chosen.includes(option.serviceId))?.passengerId;

export function seatOf(map: SeatMap, passengerId: string, chosen: string[]) {
  for (const seat of seatsOf(map)) {
    const option = seat.options.find(
      (o) => o.passengerId === passengerId && chosen.includes(o.serviceId),
    );
    if (option) return { designator: seat.designator, ...option };
  }
}

/** Takes, moves or releases the passenger's seat on this flight; a held seat is left alone. */
export function toggleSeat(chosen: string[], map: SeatMap, passengerId: string, seat: Seat) {
  const option = seat.options.find((o) => o.passengerId === passengerId);
  const holder = holderOf(seat, chosen);
  if (!option || (holder && holder !== passengerId)) return chosen;
  const held = seatOf(map, passengerId, chosen)?.serviceId;
  const others = chosen.filter((id) => id !== held);
  return held === option.serviceId ? others : [...others, option.serviceId];
}
