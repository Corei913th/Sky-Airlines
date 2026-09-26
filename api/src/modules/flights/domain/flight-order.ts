import type { Gender, PassengerTitle } from '../../passengers/domain/passenger-profile';
import type { Money } from './flight-offer';

/** A person on an order, filling the passenger slot `offerPassengerId` of the offer. */
export interface OrderPassenger {
  offerPassengerId: string;
  /** The infant travelling on this adult's lap. */
  infantOfferPassengerId?: string;
  firstName: string;
  lastName: string;
  /** `YYYY-MM-DD`. */
  dateOfBirth: string;
  gender: Gender;
  title: PassengerTitle;
  email: string;
  phone: string;
}

export interface NewFlightOrder {
  /** Ours, kept on the supplier's order to find it again. */
  bookingId: string;
  offerId: string;
  /** What the supplier is paid: the offer's total, in the offer's currency. */
  total: Money;
  passengers: OrderPassenger[];
}

export interface FlightOrder {
  id: string;
  /** The airline's booking reference (PNR). */
  reference: string;
}
