import { createContext } from "react";
import { FlightOfferSnapshot } from "@/features/flights/types/flight.type";
import {
  Passenger,
  BaggageOption,
  BaggageOptionId,
} from "@/features/bookings/types/booking.type";
import { PaymentState } from "@/features/bookings/types/payment.type";
import { searchFlightDTO } from "@/features/flights/schemas/flightSchema";

export type BookingSearchState = searchFlightDTO;
export interface BookingState {
  search?: BookingSearchState | null;
  selectedFlight?: FlightOfferSnapshot | null;
  passengers: Passenger[];
  baggageOptions: BaggageOption[];
  payment: PaymentState;
}

export interface BookingContextValue extends BookingState {
  setSearch: (s: BookingSearchState | null) => void;
  setSelectedFlight: (f: FlightOfferSnapshot | null) => void;
  setPassengers: (p: Passenger[]) => void;
  updatePassenger: (id: number, patch: Partial<Passenger>) => void;
  updatePassengerBaggage: (id: number, baggage: BaggageOptionId) => void;
  setPayment: (p: PaymentState) => void;
  totalAmount: number;
}

export const BookingContext = createContext<BookingContextValue | undefined>(
  undefined
);

// Re-export du hook pour compatibilité
export { useBooking } from "../hooks/useBooking";
