import { formatDateForAPI } from "@/utils/common";
import { searchFlightDTO } from '../schemas/flightSchema';
import { TravelClass, TripType } from "../types/flight.type";


/**
 * Convertit un objet searchFlightDTO en query string pour l'URL
 */
export function buildSearchQueryString(params: searchFlightDTO): string {
  const queryParams = new URLSearchParams();

  // Ajouter tous les champs non-null et non-undefined
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      if (value instanceof Date) {
        // Utiliser le format YYYY-MM-DD pour l'API
        queryParams.append(key, formatDateForAPI(value));
      } else if (typeof value === 'string') {
        // Vérifier si c'est une date ISO string (contient 'T')
        if (value.includes('T') && value.includes('-')) {
          const dateValue = new Date(value);
          if (!isNaN(dateValue.getTime())) {
            queryParams.append(key, formatDateForAPI(dateValue));
          } else {
            queryParams.append(key, value);
          }
        } else {
          queryParams.append(key, value);
        }
      } else {
        queryParams.append(key, String(value));
      }
    }
  });

  return queryParams.toString();
}

/**
 * Convertit une query string en objet searchFlightDTO
 */
export function parseSearchQueryString(queryString: string): searchFlightDTO | null {
  if (!queryString) return null;

  const urlSearchParams = new URLSearchParams(queryString);

  if (!urlSearchParams.toString()) return null;

  return {
    tripType: (urlSearchParams.get("tripType") || "ROUND_TRIP") as TripType,
    originLocationCode: urlSearchParams.get("originLocationCode") || "",
    destinationLocationCode: urlSearchParams.get("destinationLocationCode") || "",
    departureDate: urlSearchParams.get("departureDate") || "",
    returnDate: urlSearchParams.get("returnDate") || undefined,
    adults: parseInt(urlSearchParams.get("adults") || "1"),
    children: parseInt(urlSearchParams.get("children") || "0"),
    infants: parseInt(urlSearchParams.get("infants") || "0"),
    travelClass: (urlSearchParams.get("travelClass") || "ECONOMY") as TravelClass,
    nearbyAirportsFrom: urlSearchParams.get("nearbyAirportsFrom") === "true",
    nearbyAirportsTo: urlSearchParams.get("nearbyAirportsTo") === "true",
    directFlights: urlSearchParams.get("directFlights") === "true",
  } as any;
}

/**
 * Construit l'URL complète avec les paramètres de recherche
 */
export function buildSearchUrl(params: searchFlightDTO): string {
  const queryString = buildSearchQueryString(params);
  return `/flights-offers-search/params?${queryString}`
}
