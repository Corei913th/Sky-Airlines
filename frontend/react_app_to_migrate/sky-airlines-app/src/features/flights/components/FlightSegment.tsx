import {
  Clock,
  Utensils,
  Monitor,
  Wifi,
  Briefcase,
  Plane,
  Building,
  AlertCircle,
} from "lucide-react";

export type FlightSegmentProps = {
  logo: string;
  airline: string;
  flightNumber: string;
  departure: { time?: string; airport?: string; city?: string };
  arrival: { time?: string; airport?: string; city?: string };
  duration: string;
  amenities?: string[];
  aircraft?: string;
  operatingAirline?: string;
  stops?: Array<{
    iataCode: string;
    duration: string;
    arrivalAt: string;
    departureAt: string;
  }>;
  terminal?: string;
  isReturn?: boolean;
  itineraryLabel?: string;
};

function getAmenityIcon(amenity: string) {
  switch (amenity) {
    case "meals":
      return <Utensils className="w-4 h-4" />;
    case "entertainment":
      return <Monitor className="w-4 h-4" />;
    case "wifi":
      return <Wifi className="w-4 h-4" />;
    case "usb":
      return <Briefcase className="w-4 h-4" />;
    default:
      return null;
  }
}

export default function FlightSegment({
  logo,
  airline,
  flightNumber,
  departure,
  arrival,
  duration,
  amenities,
  aircraft,
  operatingAirline,
  stops,
  terminal,
  isReturn,
  itineraryLabel,
}: FlightSegmentProps) {
  return (
    <div className="border-l-4 border-primary pl-6 relative bg-white rounded-lg p-4 shadow-sm">
      <div className="absolute left-0 top-4 w-4 h-4 bg-primary rounded-full -translate-x-[calc(50%+2px)] border-2 border-white" />

      <div className="space-y-4">
        {/* En-tête avec compagnie et numéro de vol */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">{logo}</div>
            <div>
              <div className="font-bold text-gray-900 text-lg flex items-center gap-2">
                {airline} {flightNumber}
                {isReturn && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full font-medium">
                    Retour
                  </span>
                )}
              </div>
              {operatingAirline && operatingAirline !== airline && (
                <div className="text-sm text-gray-600 flex items-center gap-1">
                  <Building className="w-4 h-4" />
                  Opéré par {operatingAirline}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {aircraft && (
              <div className="text-sm text-gray-600 flex items-center gap-1">
                <Plane className="w-4 h-4" />
                {aircraft}
              </div>
            )}
            {itineraryLabel && (
              <div
                className={`text-xs px-2 py-1 rounded-full font-medium ${
                  isReturn
                    ? "bg-blue-100 text-blue-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {itineraryLabel}
              </div>
            )}
          </div>
        </div>

        {/* Informations de vol */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Départ */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-green-600" />
              <span className="text-xl font-bold text-gray-900">
                {departure?.time}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <div className="font-medium">{departure?.airport}</div>
              <div>{departure?.city}</div>
              {terminal && (
                <div className="text-xs text-blue-600">Terminal {terminal}</div>
              )}
            </div>
          </div>

          {/* Centre - durée et escales */}
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="text-sm text-gray-500 font-medium">
              Durée: {duration}
            </div>
            {stops && stops.length > 0 && (
              <div className="flex flex-col items-center space-y-1">
                <div className="text-xs text-orange-600 font-medium">
                  {stops.length} escale{stops.length > 1 ? "s" : ""}
                </div>
                {stops.map((stop, index) => (
                  <div
                    key={index}
                    className="text-xs text-gray-600 text-center"
                  >
                    {stop.iataCode} ({stop.duration})
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Arrivée */}
          <div className="space-y-2 text-right">
            <div className="flex items-center justify-end gap-2">
              <span className="text-xl font-bold text-gray-900">
                {arrival?.time}
              </span>
              <Clock className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-sm text-gray-600">
              <div className="font-medium">{arrival?.airport}</div>
              <div>{arrival?.city}</div>
            </div>
          </div>
        </div>

        {/* Équipements */}
        {amenities && amenities.length > 0 && (
          <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
            <span className="text-sm font-medium text-gray-700">
              Équipements:
            </span>
            <div className="flex items-center gap-3">
              {amenities.map((amenity, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1 text-gray-600"
                  title={amenity}
                >
                  {getAmenityIcon(amenity)}
                  <span className="text-xs capitalize">{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alertes spéciales */}
        {stops && stops.length > 0 && (
          <div className="flex items-start gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
            <div className="text-sm text-orange-800">
              <div className="font-medium">Changement d'avion requis</div>
              <div className="mt-1">
                {stops.map((stop, index) => (
                  <div key={index} className="text-xs">
                    Escale à {stop.iataCode}: Arrivée{" "}
                    {new Date(stop.arrivalAt).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    , Départ{" "}
                    {new Date(stop.departureAt).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    ({stop.duration})
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
