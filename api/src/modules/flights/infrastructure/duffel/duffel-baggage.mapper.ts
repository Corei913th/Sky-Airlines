import type { Offer, OfferAvailableServiceBaggage } from '@duffel/api/types';
import type { BaggageService, SupplierBaggage } from '../../domain/baggage';

const DUFFEL_BAGGAGE_SERVICE = 'baggage';

export function toSupplierBaggage(offer: Offer): SupplierBaggage {
  return {
    included: offer.slices.flatMap((slice) =>
      slice.segments.flatMap((segment) =>
        segment.passengers.flatMap(({ passenger_id, baggages }) =>
          baggages.map(({ type, quantity }) => ({
            passengerId: passenger_id,
            segmentId: segment.id,
            type,
            quantity,
          })),
        ),
      ),
    ),
    options: offer.available_services
      .filter((s): s is OfferAvailableServiceBaggage => s.type === DUFFEL_BAGGAGE_SERVICE)
      // A service shared by several passengers cannot be sold to one traveller.
      .filter((s) => s.passenger_ids.length === 1)
      .map(toBaggageService),
  };
}

function toBaggageService(service: OfferAvailableServiceBaggage): BaggageService {
  return {
    serviceId: service.id,
    passengerId: service.passenger_ids[0],
    segmentIds: service.segment_ids,
    type: service.metadata.type,
    maxWeightKg: service.metadata.maximum_weight_kg,
    maxQuantity: service.maximum_quantity,
    price: { amount: service.total_amount, currency: service.total_currency },
  };
}
