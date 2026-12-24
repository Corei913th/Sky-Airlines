import type { CreateOrder, DuffelPassengerTitle, Order } from '@duffel/api/types';
import type { FlightOrder, NewFlightOrder, OrderSegmentExtras } from '../../domain/flight-order';
import type { PassengerTitle } from '../../../passengers/domain/passenger-profile';
import { Gender } from '@sky-airlines/contracts';

const TITLES: Record<PassengerTitle, DuffelPassengerTitle> = {
  MR: 'mr',
  MRS: 'mrs',
  MS: 'ms',
  MISS: 'miss',
  DR: 'dr',
};

export function toDuffelOrder(order: NewFlightOrder): CreateOrder {
  return {
    type: 'instant',
    selected_offers: [order.offerId],
    payments: [{ type: 'balance', amount: order.total.amount, currency: order.total.currency }],
    passengers: order.passengers.map((p) => ({
      id: p.offerPassengerId,
      infant_passenger_id: p.infantOfferPassengerId,
      title: TITLES[p.title],
      gender: p.gender === Gender.MALE ? 'm' : 'f',
      given_name: p.firstName,
      family_name: p.lastName,
      born_on: p.dateOfBirth,
      email: p.email,
      phone_number: p.phone,
    })),
    metadata: { booking_id: order.bookingId },
    ...(order.serviceIds.length > 0 && {
      services: order.serviceIds.map((id) => ({ id, quantity: 1 })),
    }),
  };
}

export function toFlightOrder(order: Order): FlightOrder {
  return {
    id: order.id,
    reference: order.booking_reference,
    segments: toOrderSegmentExtras(order),
  };
}

// Terminals come back empty when unknown; baggage is the first passenger's on that segment.
export function toOrderSegmentExtras(order: Order): OrderSegmentExtras[] {
  return order.slices.flatMap((slice) =>
    slice.segments.map((segment) => ({
      originTerminal: segment.origin_terminal || null,
      destinationTerminal: segment.destination_terminal || null,
      baggages: (segment.passengers[0]?.baggages ?? []).map(({ type, quantity }) => ({
        type,
        quantity,
      })),
    })),
  );
}
