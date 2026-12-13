import { baseHttpClient } from "@/lib/baseHttpClient";
import { FlightOffer } from "../types/flight.type";
import { Response } from "@/types/api.type";
import { handleFlightSearchError, refractHttpError } from "@/utils/errors";
import { searchFlightDTO } from '../schemas/flightSchema';




export class FlightService {
  // Placeholder for potential future methods related to location services

  constructor() {
    // Initialization code if needed
  }



  async getFligthOffer(dto: searchFlightDTO): Promise<FlightOffer[] | []> {

    try {

      const apiPayload = {
        ...dto,
        departureDate: dto.departureDate instanceof Date
          ? dto.departureDate.toISOString().split('T')[0]
          : dto.departureDate,
        returnDate: dto.returnDate instanceof Date
          ? dto.returnDate.toISOString().split('T')[0]
          : dto.returnDate,
      };

      const response = await baseHttpClient.post<Response<FlightOffer[]>>(`/flights/offers-search`, apiPayload);
      return response.data.data || [];
    } catch (error) {
      // Gestion d'erreur spécialisée pour la recherche de vol
      handleFlightSearchError(error, dto);
      return [];
    }
  }

  async getFlightDetails(flightId: string): Promise<FlightOffer | null> {
    try {
      const response = await baseHttpClient.get<Response<FlightOffer>>(`/flights/offers/${flightId}`);
      return response.data.data || null;
    } catch (error) {
      // Gestion d'erreur pour les détails de vol
      refractHttpError(error);
      return null;
    }
  }
}

export const flightService = new FlightService();