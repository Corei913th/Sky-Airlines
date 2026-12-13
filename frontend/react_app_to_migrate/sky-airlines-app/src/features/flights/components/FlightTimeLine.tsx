import FlightSegment from "./FlightSegment";
import LayoverAlert from "./LayoverAlert";
import { Plane } from "lucide-react";

export default function FlightTimeline({
  timeline,
}: {
  timeline: Array<{
    airline?: string;
    flightNumber?: string;
    logo?: string;
    departure?: { time: string; airport: string; city: string };
    arrival?: { time: string; airport: string; city: string };
    duration?: string;
    amenities?: string[];
    type?: string;
    airport?: string;
    city?: string;
    isReturn?: boolean;
    itineraryIndex?: number;
  }>;
}) {
  return (
    <div className="space-y-4 mt-4">
      {timeline.map((item, i) => {
        if (item.type === "layover") {
          return (
            <LayoverAlert
              key={`layover-${i}`}
              duration={item.duration || ""}
              warning=""
            />
          );
        } else if (item.type === "itinerary-separator") {
          return (
            <div
              key={`separator-${i}`}
              className="flex items-center gap-4 py-6"
            >
              <div className="flex-1 h-px bg-gray-300"></div>
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full">
                <Plane className="w-4 h-4 text-primary rotate-45" />
                <span className="text-sm font-medium text-blue-700">
                  Vol retour
                </span>
              </div>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>
          );
        } else {
          // Vérifier que les propriétés requises sont présentes
          if (
            item.logo &&
            item.airline &&
            item.flightNumber &&
            item.departure &&
            item.arrival &&
            item.duration
          ) {
            return <FlightSegment key={`seg-${i}`} {...(item as any)} />;
          }
          return null;
        }
      })}
    </div>
  );
}
