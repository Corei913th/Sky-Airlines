import { FlightOfferSnapshot } from "@/features/flights/types/flight.type";
import { ReactNode, useMemo, useState, useEffect } from "react";
import { BaggageOption, Passenger } from "../types/booking.type";
import { PaymentState } from "../types/payment.type";
import {
  BookingContextValue,
  BookingSearchState,
  BookingContext,
} from "../contexts/BookingContext";
import { BOOKING_STORAGE_KEY } from "@/constants/session.constants";



// Fonction pour charger depuis localStorage
const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem(BOOKING_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Erreur lors du chargement du booking depuis localStorage:', error);
    return {};
  }
};

// Fonction pour sauvegarder dans localStorage
const saveToStorage = (data: any) => {
  try {
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Erreur lors de la sauvegarde du booking dans localStorage:', error);
  }
};

export function BookingProvider({ children }: { children: ReactNode }) {
  // Charger l'état initial depuis localStorage
  const storedData = loadFromStorage();

  const [search, setSearchState] = useState<BookingSearchState | null>(storedData.search || null);
  const [selectedFlight, setSelectedFlightState] =
    useState<FlightOfferSnapshot | null>(storedData.selectedFlight || null);
  const [passengers, setPassengersState] = useState<Passenger[]>(storedData.passengers || []);
  const [baggageOptions] = useState<BaggageOption[]>([
    { id: "none", label: "Aucun bagage", price: 0 },
    { id: "15kg", label: "15 kg", price: 35 },
    { id: "23kg", label: "23 kg (Recommandé)", price: 50 },
    { id: "32kg", label: "32 kg", price: 75 },
  ]);
  const [payment, setPayment] = useState<PaymentState>({
    method: "card",
    card: null,
    mobileMoney: null,
  });

  // Sauvegarder automatiquement dans localStorage
  useEffect(() => {
    const dataToSave = {
      search,
      selectedFlight,
      passengers,
    };
    saveToStorage(dataToSave);
  }, [search, selectedFlight, passengers]);

  const totalAmount = useMemo(() => {
    const base = selectedFlight?.data?.price?.total ? Number(selectedFlight.data.price.total) : 618; // fallback
    const bagTotal = passengers.reduce((sum, p) => {
      const opt = baggageOptions.find((o) => o.id === p.baggage);
      return sum + (opt?.price || 0);
    }, 0);
    return base * passengers.length + bagTotal;
  }, [selectedFlight, passengers, baggageOptions]);

  const value: BookingContextValue = {
    search,
    selectedFlight,
    passengers,
    baggageOptions,
    payment,
    setSearch: setSearchState,
    setSelectedFlight: setSelectedFlightState,
    setPassengers: setPassengersState,
    updatePassenger: (id, patch) =>
      setPassengersState((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      ),
    updatePassengerBaggage: (id, baggage) =>
      setPassengersState((prev) =>
        prev.map((p) => (p.id === id ? { ...p, baggage } : p))
      ),
    setPayment,
    totalAmount,
  };

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}
