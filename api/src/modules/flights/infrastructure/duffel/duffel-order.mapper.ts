import type { CreateOrder, DuffelPassengerTitle } from '@duffel/api/types';
import type { NewFlightOrder } from '../../domain/flight-order';
import type { PassengerTitle } from '../../../passengers/domain/passenger-profile';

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
      gender: p.gender === 'MALE' ? 'm' : 'f',
      given_name: p.firstName,
      family_name: p.lastName,
      born_on: p.dateOfBirth,
      email: p.email,
      phone_number: p.phone,
    })),
    metadata: { booking_id: order.bookingId },
  };
}
