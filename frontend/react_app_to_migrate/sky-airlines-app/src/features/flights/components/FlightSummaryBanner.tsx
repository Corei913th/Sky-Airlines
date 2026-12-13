import { Plane, Clock, MapPin, Calendar } from "lucide-react";
import { ReactNode } from "react";

export type FlightSummaryProps = {
  logo?: ReactNode;
  departureTime: string;
  departureAirport: string;
  arrivalTime: string;
  arrivalAirport: string;
  durationLabel: string;
  stopsLabel?: string;
  airline?: string;
  flightNumber?: string;
  aircraft?: string;
  date?: string;
  isRoundTrip?: boolean;
  compact?: boolean;
  className?: string;
};

export default function FlightSummaryBanner({
  logo,
  departureTime,
  departureAirport,
  arrivalTime,
  arrivalAirport,
  durationLabel,
  stopsLabel,
  airline,
  flightNumber,
  aircraft,
  date,
  isRoundTrip,
  compact = false,
  className = "",
}: FlightSummaryProps) {
  const containerPad = compact ? "p-3 mb-2" : "p-6 mb-6";
  const timeClass = compact ? "text-xl" : "text-3xl";
  const durationTextClass = compact ? "text-xs" : "text-sm";

  return (
    <div
      className={`bg-linear-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 ${containerPad} ${className}`}
    >
      {/* En-tête avec numéro de vol et date */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{logo ?? "✈️"}</div>
          <div>
            <div className="text-lg font-bold text-gray-900 flex items-center gap-2">
              {airline && flightNumber ? `${airline} ${flightNumber}` : "Vol"}
              {isRoundTrip && (
                <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full font-medium">
                  Aller-retour
                </span>
              )}
            </div>
            {aircraft && (
              <div className="text-sm text-gray-600 flex items-center gap-1">
                <Plane className="w-4 h-4" />
                {aircraft}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {isRoundTrip && (
            <div className="text-sm text-green-600 font-medium">
              ✓ Aller-retour
            </div>
          )}
          {date && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              {date}
            </div>
          )}
        </div>
      </div>

      {/* Informations de vol principales */}
      <div className="flex items-center gap-8">
        {/* Départ */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className={`${timeClass} font-bold text-gray-900`}>
              {departureTime}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="w-4 h-4" />
            <span className="font-medium">{departureAirport}</span>
          </div>
        </div>

        {/* Centre - durée et avion */}
        <div className="flex-1 flex flex-col items-center">
          <div
            className={`${durationTextClass} text-gray-500 mb-2 font-medium`}
          >
            Durée: {durationLabel}
          </div>
          <div className="w-full h-0.5 bg-blue-300 relative mb-2">
            <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-blue-600 bg-white rounded-full border-2 border-blue-300" />
          </div>
          {stopsLabel && (
            <div className="text-sm font-medium text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              {stopsLabel}
            </div>
          )}
        </div>

        {/* Arrivée */}
        <div className="flex-1 text-right">
          <div className="flex items-center justify-end gap-2 mb-1">
            <span className={`${timeClass} font-bold text-gray-900`}>
              {arrivalTime}
            </span>
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-center justify-end gap-2 text-gray-600">
            <span className="font-medium">{arrivalAirport}</span>
            <MapPin className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
