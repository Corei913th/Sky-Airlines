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
  /** What the supplier is paid, in the offer's currency: the offer plus the services. */
  total: Money;
  /** Seats and bags to buy with the order. */
  services: Array<{ id: string; quantity: number }>;
  passengers: OrderPassenger[];
}

/** What the order confirms about one segment, only known once it exists. Baggage is the first passenger's: the same fare applies to everyone booked together. */
export interface OrderSegmentExtras {
  originTerminal: string | null;
  destinationTerminal: string | null;
  baggages: Array<{ type: 'checked' | 'carry_on'; quantity: number }>;
}

export interface FlightOrder {
  id: string;
  /** The airline's booking reference (PNR). */
  reference: string;
  /** One entry per segment, in the same order as the booking's slices and their segments. */
  segments: OrderSegmentExtras[];
}
