import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, AlertCircle } from "lucide-react";
import {
  BaggageOption,
  BaggageOptionId,
} from "@/features/bookings/types/booking.type";
import { TrustMessage } from "@/features/bookings/components/TrustMessage";
import { SummarySidebar } from "@/features/bookings/components/SummarySidebar";
import { PassengerCard } from "@/features/bookings/components/PassengerCard";
import { useBooking } from "../hooks/useBooking";
import { useNavigate } from "react-router-dom";
import FlightSummaryBanner from "@/features/flights/components/FlightSummaryBanner";
import FlightTimeline from "@/features/flights/components/FlightTimeLine";
import { buildFlightDetails } from "@/features/flights/utils/buildFlightDetails";
import { Card } from "@/components/ui/card";
import { Plane } from "lucide-react";
import { formatDuration } from "@/utils/common";

const baggageOptions: BaggageOption[] = [
  { id: "none", label: "Aucun bagage", price: 0 },
  { id: "15kg", label: "15 kg", price: 35 },
  { id: "23kg", label: "23 kg (Recommandé)", price: 50 },
  { id: "32kg", label: "32 kg", price: 75 },
];

export default function BookingPassengersPage() {
  const navigate = useNavigate();
  const { passengers, setPassengers, updatePassenger, updatePassengerBaggage, selectedFlight, search } =
    useBooking();

  const [expandedPassengers, setExpandedPassengers] = useState<number[]>([]);

  useEffect(() => {
    if (passengers.length === 0) {
      setPassengers([
        { id: 1, sameAsUser: false, baggage: "none" as BaggageOptionId },
      ]);
      setExpandedPassengers([1]);
    }
  }, [passengers.length, setPassengers]);

  const addPassenger = () => {
    if (!search) return;

    const maxPassengers = (search.adults || 0) + (search.children || 0) + (search.infants || 0);
    if (passengers.length >= maxPassengers) return;

    const newId = Date.now();
    setPassengers([
      ...passengers,
      { id: newId, sameAsUser: false, baggage: "none" as BaggageOptionId },
    ]);
    setExpandedPassengers([...expandedPassengers, newId]);
  };

  const removePassenger = (id: number) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((p) => p.id !== id));
      setExpandedPassengers(expandedPassengers.filter((pid) => pid !== id));
    }
  };

  const toggleExpanded = (id: number) => {
    setExpandedPassengers((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const updateBaggage = (id: number, baggage: BaggageOptionId) => {
    updatePassengerBaggage(id, baggage);
  };

  const calculateTotal = () => {
    const flightPrice = selectedFlight?.data.price.total;
    const baggageTotal = passengers.reduce((sum, p) => {
      const option = baggageOptions.find((opt) => opt.id === p.baggage);
      return sum + (option?.price || 0);
    }, 0);
    return Number(flightPrice) * passengers.length + baggageTotal;
  };


  const flightDetails = selectedFlight
    ? buildFlightDetails(selectedFlight)
    : null;

  const flightInfo =
    selectedFlight && flightDetails ? (
      <Card className="p-6 mb-6 max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Vol sélectionné</h2>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">
              {flightDetails.date}
            </p>
          </div>
        </div>

        <FlightSummaryBanner
          logo={<Plane className="w-5 h-5 text-primary" />}
          departureTime={flightDetails.departure.time}
          departureAirport={flightDetails.departure.airport}
          arrivalTime={flightDetails.arrival.time}
          arrivalAirport={flightDetails.arrival.airport}
          durationLabel={formatDuration(flightDetails.duration)}
          stopsLabel={flightDetails.stopsLabel}
          airline={flightDetails.segments[0]?.airline}
          flightNumber={flightDetails.segments[0]?.flightNumber}
          aircraft={flightDetails.segments[0]?.aircraft}
          date={flightDetails.date}
          isRoundTrip={flightDetails.isRoundTrip}
        />

        <div className="mt-3">
          <FlightTimeline timeline={flightDetails.timeline} />
        </div>
      </Card>
    ) : null;

  // Fonction pour déterminer le type de passager
  const getPassengerType = (index: number) => {
    if (!search) return { isAdult: false, isChild: false, isInfant: false };

    const adults = search.adults || 0;
    const children = search.children || 0;
    //const infants = search.infants || 0;

    if (index < adults) {
      return { isAdult: true, isChild: false, isInfant: false };
    } else if (index < adults + children) {
      return { isAdult: false, isChild: true, isInfant: false };
    } else {
      return { isAdult: false, isChild: false, isInfant: true };
    }
  };

  const allPassengersComplete = (() => {
    if (!search) return false;

    const adults = passengers.filter(p => {
      if (!p.dateOfBirth) return false;
      const birthDate = new Date(p.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 18;
    });

    const children = passengers.filter(p => {
      if (!p.dateOfBirth) return false;
      const birthDate = new Date(p.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age < 18 && age >= 2;
    });

    const infants = passengers.filter(p => {
      if (!p.dateOfBirth) return false;
      const birthDate = new Date(p.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age < 2;
    });

    // Vérifier qu'il y a au moins un adulte
    if (adults.length === 0 && (children.length > 0 || infants.length > 0)) {
      return false;
    }

    // Vérifier que le nombre correspond à la recherche
    const expectedAdults = search.adults || 0;
    const expectedChildren = search.children || 0;
    const expectedInfants = search.infants || 0;

    if (adults.length !== expectedAdults || children.length !== expectedChildren || infants.length !== expectedInfants) {
      return false;
    }

    return passengers.every((p) => {
      // Vérifier les champs obligatoires
      if (!p.firstName?.trim() || !p.lastName?.trim() || !p.dateOfBirth || !p.gender || !p.nationality || !p.passportNumber?.trim() || !p.passportExpiration) {
        return false;
      }

      // Vérifier que la date de naissance n'est pas dans le futur
      const birthDate = new Date(p.dateOfBirth);
      const today = new Date();
      if (birthDate > today) {
        return false;
      }

      // Vérifier que le passeport n'est pas expiré
      const expirationDate = new Date(p.passportExpiration);
      if (expirationDate <= today) {
        return false;
      }

      return true;
    });
  })();

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Passagers */}
            <div className="space-y-4 max-w-2xl">
              {/* Trust message */}
              <TrustMessage />
              <div className="flex items-center justify-between ">
                <h2 className="text-xl font-bold text-foreground">
                  Passagers ({passengers.length})
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addPassenger}
                  disabled={!search || passengers.length >= ((search.adults || 0) + (search.children || 0) + (search.infants || 0))}
                  className="h-9"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter
                </Button>
              </div>

              {/* Liste des passagers */}
              <div className="space-y-3">
                {passengers.map((passenger, index) => {
                  const passengerType = getPassengerType(index);
                  return (
                    <PassengerCard
                      key={passenger.id}
                      passenger={passenger}
                      index={index}
                      isExpanded={expandedPassengers.includes(passenger.id)}
                      baggageOptions={baggageOptions}
                      onToggle={() => toggleExpanded(passenger.id)}
                      onRemove={() => removePassenger(passenger.id)}
                      onEdit={(data) => updatePassenger(passenger.id, data)}
                      onBaggageChange={(baggage) =>
                        updateBaggage(passenger.id, baggage)
                      }
                      canRemove={passengers.length > 1}
                      isAdult={passengerType.isAdult}
                      isChild={passengerType.isChild}
                      isInfant={passengerType.isInfant}
                    />
                  );
                })}
              </div>

              {/* Message d'invalidité */}
              {!allPassengersComplete && (
                <Card className="p-4 bg-destructive/10 border-destructive/20">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
                    <div className="text-sm text-foreground">
                      <p className="font-semibold mb-1">Informations incomplètes</p>
                      <p className="text-muted-foreground">
                        Veuillez compléter et corriger les informations de tous les passagers avant de continuer.
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </div>
            {flightInfo}
          </div>

          {/* --- COLONNE DROITE (SIDEBAR) --- */}
          <div className="lg:col-span-1">
            <SummarySidebar
              passengers={passengers}
              baggageOptions={baggageOptions}
              calculateTotal={calculateTotal}
              onPrimaryAction={() => navigate("/booking/payment")}
              primaryActionLabel="Continuer vers le paiement"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
