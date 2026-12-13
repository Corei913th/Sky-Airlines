import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlightOffer } from "../types/flight.type";
import { useMemo } from "react";
import FlightSummaryBanner from "./FlightSummaryBanner";

export type FlightCardProps = {
  offer: FlightOffer;
  favorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onSelect?: (id: string) => void;
};

export default function FlightCard({
  offer,
  favorite,
  onToggleFavorite,
  onSelect,
}: FlightCardProps) {
  const summary = useMemo(() => {
    const itin = offer.itineraries[0];
    const first = itin.segments[0];
    const last = itin.segments[itin.segments.length - 1];
    const airline = offer.validatingAirlineCodes?.[0] ?? first.carrierCode;
    const stops = Math.max(0, itin.segments.length - 1);
    return {
      airline,
      departureTime: new Date(first.departure.at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      departureAirport: first.departure.iataCode,
      arrivalTime: new Date(last.arrival.at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      arrivalAirport: last.arrival.iataCode,
      duration: itin.duration,
      stops,
      stopCities: itin.segments.slice(0, -1).map((s) => s.arrival.iataCode),
      price: offer.price.total,
      currency: offer.price.currency,
    };
  }, [offer]);

  return (
    <div className="hover:shadow-lg transition-shadow max-h-[200px] overflow-hidden p-2 rounded-xl border">
      <div className="p-2">
        <div className="flex items-center justify-between gap-2">
          {/* Details */}
          <div className="flex-1">
            <FlightSummaryBanner
              compact
              className="bg-transparent"
              logo={null}
              departureTime={summary.departureTime}
              departureAirport={summary.departureAirport}
              arrivalTime={summary.arrivalTime}
              arrivalAirport={summary.arrivalAirport}
              durationLabel={summary.duration}
              stopsLabel={
                summary.stops > 0
                  ? `${summary.stops} escale${
                      summary.stops > 1 ? "s" : ""
                    } ${summary.stopCities.join(", ")}`
                  : undefined
              }
            />
          </div>
          {/* Price & actions */}
          <div className="flex flex-col items-end gap-2">
            <button
              onClick={() => onToggleFavorite?.(offer.id)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {""}
              <Heart
                className={`w-5 h-5 ${
                  favorite
                    ? "fill-destructive text-destructive"
                    : "text-gray-400"
                }`}
              />
            </button>
            <div className="text-right">
              <div className="text-xs text-gray-500 mb-1">
                1 option de réservation
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-2 leading-tight">
                {Number(summary.price).toFixed(0)} {summary.currency}
              </div>
              <Button
                size="sm"
                className="bg-blue-900 hover:bg-blue-800 text-white rounded-lg px-5 py-2"
                onClick={() => onSelect?.(offer.id)}
              >
                À partir de {Number(summary.price).toFixed(0)}{" "}
                {summary.currency}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
