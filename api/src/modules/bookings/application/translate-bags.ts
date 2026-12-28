import type { BaggageService } from '../../flights/domain/baggage';
import type { OfferDetail } from '../../flights/domain/offer-detail';

interface OfferBags {
  offer: OfferDetail;
  options: BaggageService[];
}

export interface BagRequest {
  /** The traveller's passenger slot on the offer the bag was chosen on, and on the booking's own. */
  chosenPassengerId: string;
  offerPassengerId: string;
  serviceId: string;
  quantity: number;
}

/**
 * Carries bags chosen on one offer over to another offer of the same flights, by segment positions, type, weight and passenger.
 *
 * @param chosen The offer the bags were chosen on, with its options.
 * @param copy The offer they are wanted on, with its options.
 * @param requested Each chosen service with the traveller's slot on both offers.
 * @returns The same requests with the copy's services; a bag the copy does not sell, or another passenger's, gets an empty service.
 */
export function translateBags(chosen: OfferBags, copy: OfferBags, requested: BagRequest[]) {
  return requested.map((request) => {
    const old = chosen.options.find(
      (o) => o.serviceId === request.serviceId && o.passengerId === request.chosenPassengerId,
    );
    const wanted = old && kindOf(chosen.offer, old);
    const twins = chosen.options.filter(
      (o) => o.passengerId === old?.passengerId && kindOf(chosen.offer, o) === wanted,
    );
    const matches = copy.options.filter(
      (o) => o.passengerId === request.offerPassengerId && kindOf(copy.offer, o) === wanted,
    );
    const found = old && matches[twins.indexOf(old)];
    return { ...request, serviceId: found?.serviceId ?? '' };
  });
}

// What stays the same from one search to the next: identifiers do not.
function kindOf({ slices }: OfferDetail, { type, maxWeightKg, segmentIds }: BaggageService) {
  const ids = slices.flatMap((slice) => slice.segments.map((segment) => segment.id));
  const positions = segmentIds.map((id) => ids.indexOf(id)).sort((a, b) => a - b);
  return JSON.stringify([type, maxWeightKg, positions]);
}
