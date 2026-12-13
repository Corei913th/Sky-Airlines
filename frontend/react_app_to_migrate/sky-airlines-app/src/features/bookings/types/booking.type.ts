import { FlightOffer, FlightOfferSnapshot } from "@/features/flights/types/flight.type";
import { CardDetails } from "./payment.type";
import { MobileMoneyDetails } from "./payment.type";
import { User } from "@/features/users/schemas/userSchema";


export enum Gender { M = "M", F = "F" };

export interface Passenger {
  id: number;
  sameAsUser: boolean;

  // Infos perso
  firstName?: string;
  lastName?: string;
  gender?: Gender;
  dateOfBirth?: string;

  // Passeport
  passportNumber?: string;
  passportExpiration?: string;

  // Nationalité
  nationality?: string;

  // Bagage
  baggage: BaggageOptionId;
}

export type BaggageOptionId = "none" | "15kg" | "23kg" | "32kg";

export interface BaggageOption {
  id: BaggageOptionId;
  label: string;
  price: number;
}

export interface CountryOption {
  name: string;
}


export interface CompleteBookingResponse {
  booking: Booking;
  tickets: TicketDownloadInfo[];
}


export interface Booking {
  id: string;
  pnr: string;           
  status: BookingStatusEnum;
  totalAmount: number;   
  amadeusOrderId: string;
  offerSnapshot: FlightOfferSnapshot;
  currency: string;      
  userId: string;
  created_at: string;     // Date ISO string
  updated_at: string;     // Date ISO string
  
  
  user?: User;
  passengers?: Passenger[];
  payment?: Payment;
  tickets?: Ticket[];
}

export enum BookingStatusEnum {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  paymentMethod: string;  // "card", "cash", "mobile_money"
  provider: string;       // "STRIPE", etc.
  transactionId: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  bookingId: string;
  passengerId: string;
  ticketNumber: string;   // Ex: "TKTABC123001"
  status: 'ISSUED' | 'VOIDED' | 'REFUNDED';
  created_at: string;
  updated_at: string;
  
  // Relations
  passenger?: Passenger;
  booking?: Booking;
}

export interface BookingData {
  id: string;
  pnr: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  totalAmount: number;
  currency: string;
  amadeusOrderId: string;
  created_at: string;
  updated_at: string;
  // Autres propriétés du booking...
}

export interface TicketDownloadInfo {
  id: string;
  ticketNumber: string;
  passengerName: string;
  status: 'ISSUED' | 'VOIDED' | 'REFUNDED';
  downloadUrl: string;
  emailSent: boolean;
}

export interface ConfirmBookingPayload {
  search: {
    tripType: string;
    originLocationCode: string;
    destinationLocationCode: string;
    departureDate: string; // Format YYYY-MM-DD
    returnDate?: string;   // Format YYYY-MM-DD
    adults: number;
    children?: number;
    infants?: number;
    travelClass: string;
    nearbyAirportsFrom?: boolean;
    nearbyAirportsTo?: boolean;
    directFlights?: boolean;
  };
  selectedFlight: FlightOfferSnapshot | null; // Données Amadeus du vol sélectionné
  passengers: Array<{
    id: string | number;
    sameAsUser?: boolean;
    baggage: string;
  }>;
  baggages: string[];
  totalAmount: number;
  payment: {
    method: string;
    details: CardDetails | MobileMoneyDetails | null | undefined;
  };
  userId?: string;
}
