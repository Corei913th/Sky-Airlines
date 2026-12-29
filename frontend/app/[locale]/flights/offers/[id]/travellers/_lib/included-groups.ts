import { BaggageType, type FlightSegment, type IncludedBaggage } from '@sky-airlines/contracts';
import { routeOf } from './route-of';

export type IncludedGroup = { cabin: number; checked: number; routes: string[] };

/** One passenger's included bags, with the flights that include the same ones grouped. */
export function includedGroups(segments: FlightSegment[], included: IncludedBaggage[]) {
  const groups: IncludedGroup[] = [];
  for (const segment of segments) {
    const countOf = (type: BaggageType) =>
      included
        .filter((bag) => bag.segmentId === segment.id && bag.type === type)
        .reduce((sum, bag) => sum + bag.quantity, 0);
    const cabin = countOf(BaggageType.CARRY_ON);
    const checked = countOf(BaggageType.CHECKED);
    const same = groups.find((group) => group.cabin === cabin && group.checked === checked);
    if (same) same.routes.push(routeOf(segment));
    else groups.push({ cabin, checked, routes: [routeOf(segment)] });
  }
  return groups;
}
