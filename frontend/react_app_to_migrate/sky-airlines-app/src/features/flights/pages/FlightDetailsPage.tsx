import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import FlightDetailsHeader from "../components/FlightDetailsHeader";
import PriceInfoCard from "../components/PriceInfoCard";
import FlightSummaryBanner from "../components/FlightSummaryBanner";
import FlightTimeline from "../components/FlightTimeLine";
import { ErrorScreen, LoadingScreen } from "../components";
import { ProvidersPanel } from "../components";
import { useBooking } from "../../bookings/hooks/useBooking";

import { buildFlightDetails } from "../utils/buildFlightDetails";
import { FlightOffer } from "../types/flight.type";
import { Plane } from "lucide-react";

export default function FlightDetailsPage() {
  const navigate = useNavigate();
  const { selectedFlight } = useBooking();

  const [showPriceInfo, setShowPriceInfo] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleGoToLastPage = () => {
    navigate(-1);
  };

  if (isLoading) return <LoadingScreen />;
  if (!selectedFlight) {
    return <ErrorScreen onBack={handleGoToLastPage} />;
  } else {
    setIsLoading(false);
  }

  const details = buildFlightDetails(
    selectedFlight.data as unknown as FlightOffer
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <FlightDetailsHeader
        details={{
          date: details.date,
          route: {
            from: details.departure.airport,
            to: details.arrival.airport,
            fromCode: details.departure.airport,
            toCode: details.arrival.airport,
          },
        }}
        onBack={handleGoToLastPage}
      />

      <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <PriceInfoCard
            open={showPriceInfo}
            onToggle={() => setShowPriceInfo(!showPriceInfo)}
          />

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Détails du vol
              </h2>
              <div className="text-right">
                <p className="text-sm text-gray-600">Aller {details.date}</p>
                <p className="text-xs text-gray-500 mt-1">
                  toutes les heures sont données en heure locale
                </p>
              </div>
            </div>
            <FlightSummaryBanner
              logo={<Plane className="w-6 h-6 text-primary" />}
              departureTime={details.departure.time}
              departureAirport={details.departure.airport}
              arrivalTime={details.arrival.time}
              arrivalAirport={details.arrival.airport}
              durationLabel={String(details.duration)}
              stopsLabel={details.stopsLabel}
            />
            <FlightTimeline timeline={details.timeline} />
          </Card>
        </div>

        <ProvidersPanel />
      </div>
    </div>
  );
}
