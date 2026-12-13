import { useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PaymentMethod } from "@/features/bookings/types/payment.type";
import { PaymentMethodSelector } from "@/features/bookings/components/payment/PaymentMethodSelector";
import { CardPaymentForm } from "@/features/bookings/components/payment/CardPaymentForm";
import { MobileMoneyForm } from "@/features/bookings/components/payment/MobileMoneyForm";
import { SummarySidebar } from "@/features/bookings/components/SummarySidebar";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../hooks/useBooking";
import { useBookingConfirmation } from "../hooks/queries/useBooking";
import { formatDateForAPI } from "@/utils/common";
import { CardDetails, MobileMoneyDetails } from "../types/payment.type";



export default function PaymentPage() {
  const navigate = useNavigate();
  const {
    passengers,
    baggageOptions,
    totalAmount,
    selectedFlight,
    search,
  } = useBooking();
  const [method, setMethod] = useState<PaymentMethod>("card");

  const cardSubmitRef = useRef<(() => void) | null>(null);
  const mmSubmitRef = useRef<(() => void) | null>(null);

  const { confirmBooking, isLoading } = useBookingConfirmation();


  console.log("PaymentPage - selectedFlight:", selectedFlight);
  console.log("PaymentPage - search:", search);

  // Redirect if no flight is selected or search data is missing
  if (!selectedFlight || !search) {
    console.error("Missing booking data, redirecting to flight search");
    navigate("/flights-offers-search", { replace: true });
    return null;
  }

  const handlePay = () => {
    if (!selectedFlight) {
      // This should not happen if navigation is correct, but let's be safe
      console.error("No flight selected");
      return;
    }

    if (method === "card") {
      cardSubmitRef.current?.();
    } else if (method === "mobile_money") {
      mmSubmitRef.current?.();
    } else {
      // Cash: no form, accept directly
      finalizePayment({ method: "cash", details: undefined });
    }
  };



  const finalizePayment = async (payload: { method: string; details: CardDetails | MobileMoneyDetails | undefined }) => {
    if (!search) {
      throw new Error("Search parameters are required for booking");
    }

    if (!selectedFlight) {
      throw new Error("Flight selection is required for booking");
    }

    // Ensure dates are Date objects
    const departureDate = search.departureDate instanceof Date ? search.departureDate : new Date(search.departureDate);
    const returnDate = search.returnDate ? (search.returnDate instanceof Date ? search.returnDate : new Date(search.returnDate)) : undefined;

    const bookingPayload = {
      search: {
        tripType: search.tripType,
        originLocationCode: search.originLocationCode,
        destinationLocationCode: search.destinationLocationCode,
        departureDate: formatDateForAPI(departureDate),
        returnDate: returnDate ? formatDateForAPI(returnDate) : undefined,
        adults: search.adults,
        children: search.children,
        infants: search.infants,
        travelClass: search.travelClass,
        nearbyAirportsFrom: search.nearbyAirportsFrom,
        nearbyAirportsTo: search.nearbyAirportsTo,
        directFlights: search.directFlights,
      },
      selectedFlight: selectedFlight,
      passengers: passengers.map(p => ({
        id: p.id.toString(),
        sameAsUser: p.sameAsUser,
        baggage: p.baggage,
        firstName: p.firstName,
        lastName: p.lastName,
        dateOfBirth: p.dateOfBirth,
        gender: p.gender,
        nationality: p.nationality,
        passportNumber: p.passportNumber,
        passportExpiration: p.passportExpiration,
      })),
      baggages: passengers.map(p => p.baggage),
      totalAmount,
      payment: payload
    }

    await confirmBooking(bookingPayload);

    // Log final payload as requested

    console.log("BOOKING_CONFIRMATION_PAYLOAD", bookingPayload);

    const bookingId = `SKY-${Date.now()}`;
    navigate("/booking/confirmation", { state: { bookingId } });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-4">
            <h2 className="text-lg font-semibold mb-2">Méthode de paiement</h2>
            <PaymentMethodSelector value={method} onChange={setMethod} />
          </Card>

          {method === "card" && (
            <Card className="p-4">
              <h3 className="text-base font-semibold mb-3">
                Paiement par carte
              </h3>
              <CardPaymentForm
                showPreview={false}
                registerSubmit={(submit) => (cardSubmitRef.current = submit)}
                onValid={(data) =>
                  finalizePayment({ method: "card", details: data })
                }
              />
            </Card>
          )}

          {method === "mobile_money" && (
            <Card className="p-4">
              <h3 className="text-base font-semibold mb-3">Mobile Money</h3>
              <MobileMoneyForm
                registerSubmit={(submit) => (mmSubmitRef.current = submit)}
                onValid={(data) =>
                  finalizePayment({ method: "mobile_money", details: data })
                }
              />
            </Card>
          )}

          {method === "cash" && (
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">
                Vous paierez en agence. Votre réservation sera mise en attente.
              </p>
            </Card>
          )}

          <Button onClick={handlePay} disabled={isLoading} className="w-full mt-4">
            {isLoading ? "Traitement..." : "Payer maintenant"}
          </Button>
        </div>

        <SummarySidebar
          passengers={passengers}
          baggageOptions={baggageOptions}
          calculateTotal={() => totalAmount}
          primaryActionLabel=""
        />
      </div>
    </div>
  );
}
