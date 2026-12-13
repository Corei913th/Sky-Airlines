import { formatDate, formatTime } from "@/utils/common";
import { FlightOfferSnapshot, Segment } from "../types/flight.type";
import { calculateLayoverTime } from "./calculateLayover";

export const buildFlightDetails = (flightOffer: FlightOfferSnapshot) => {
  const isRoundTrip = flightOffer.data.itineraries.length > 1;

  // Traiter tous les itinéraires (aller et retour)
  const allSegments: Array<{
    airline: string;
    flightNumber: string;
    logo: string;
    departure: { time: string; airport: string; city: string };
    arrival: { time: string; airport: string; city: string };
    duration: string;
    amenities: string[];
    aircraft?: string;
    operatingAirline?: string;
    stops?: any[];
    terminal?: string;
    isReturn?: boolean;
    itineraryIndex?: number;
    itineraryLabel?: string;
  }> = [];
  const timeline: Array<{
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
  }> = [];

  let totalStopsCount = 0;

  flightOffer.data.itineraries.forEach((itinerary, itineraryIndex) => {
    const isReturn = itineraryIndex > 0;
    const itineraryLabel = isReturn ? "Retour" : "Aller";

    // Ajouter un séparateur pour le retour
    if (isReturn) {
      timeline.push({
        type: "itinerary-separator",
        itineraryIndex,
      });
    }

    const segments = itinerary.segments.map((segment: Segment) => ({
      airline: segment.carrierCode,
      flightNumber: `${segment.carrierCode}${segment.number}`,
      logo: "✈️",
      departure: {
        time: formatTime(segment.departure.at),
        airport: segment.departure.iataCode,
        city: segment.departure.iataCode,
      },
      arrival: {
        time: formatTime(segment.arrival.at),
        airport: segment.arrival.iataCode,
        city: segment.arrival.iataCode,
      },
      duration: segment.duration,
      amenities: ["meals", "entertainment", "wifi"],
      aircraft: segment.aircraft?.code,
      operatingAirline: segment.operating?.carrierCode,
      stops: segment.stops || [],
      terminal: segment.departure.terminal,
      isReturn,
      itineraryIndex,
      itineraryLabel,
    }));

    allSegments.push(...segments);

    segments.forEach((segment, index) => {
      timeline.push(segment);

      // Gérer les escales dans le segment (stops)
      if (segment.stops && segment.stops.length > 0) {
        segment.stops.forEach((stop) => {
          timeline.push({
            type: "layover",
            duration: stop.duration,
            airport: stop.iataCode,
            city: stop.iataCode,
            isReturn,
            itineraryIndex,
          });
          totalStopsCount++;
        });
      }

      // Gérer les connexions entre segments
      if (index < segments.length - 1) {
        const next = itinerary.segments[index + 1];
        const layoverTime = calculateLayoverTime(segment.arrival.time, formatTime(next.departure.at));

        timeline.push({
          type: "layover",
          duration: layoverTime,
          airport: segment.arrival.airport,
          city: segment.arrival.city,
          isReturn,
          itineraryIndex,
        });
        totalStopsCount++;
      }
    });
  });

  // Informations générales (basées sur le premier itinéraire pour l'instant)
  const firstItinerary = flightOffer.data.itineraries[0];
  const firstSegment = firstItinerary.segments[0];
  const lastSegmentOfLastItinerary = flightOffer.data.itineraries[flightOffer.data.itineraries.length - 1].segments[
    flightOffer.data.itineraries[flightOffer.data.itineraries.length - 1].segments.length - 1
  ];

  return {
    date: formatDate(firstSegment.departure.at),
    departure: {
      time: formatTime(firstSegment.departure.at),
      airport: firstSegment.departure.iataCode,
    },
    arrival: {
      time: formatTime(lastSegmentOfLastItinerary.arrival.at),
      airport: lastSegmentOfLastItinerary.arrival.iataCode,
    },
    duration: flightOffer.data.itineraries.reduce((total, itinerary) => total + parseDuration(itinerary.duration), 0),
    segments: allSegments,
    timeline,
    stopsLabel: totalStopsCount === 0
      ? "Direct"
      : `${totalStopsCount} escale${totalStopsCount > 1 ? "s" : ""}`,
    isRoundTrip,
    itineraries: flightOffer.data.itineraries.map((itinerary, index) => ({
      index,
      isReturn: index > 0,
      duration: itinerary.duration,
      segmentsCount: itinerary.segments.length,
    })),
  };
};

// Fonction helper pour parser la durée (ex: "PT9H50M" -> minutes)
const parseDuration = (duration: string): number => {
  const hoursMatch = duration.match(/(\d+)H/);
  const minutesMatch = duration.match(/(\d+)M/);

  const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;

  return hours * 60 + minutes;
};
