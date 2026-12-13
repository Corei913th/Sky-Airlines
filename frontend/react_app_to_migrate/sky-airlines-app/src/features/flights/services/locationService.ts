import { baseHttpClient } from "@/lib/baseHttpClient";
import { Airport } from "../types/flight.type";
import { Response } from "@/types/api.type";
import { refractHttpError } from "@/utils/errors";




export class LocationService {
  // Placeholder for potential future methods related to location services

  constructor() {
    // Initialization code if needed
  }



  async getCityAirports(cityName: string): Promise<Airport[] | []> {

    try {
      const response = await baseHttpClient.get<Response<Airport[]>>(`/locations/search/`, { params: { keyword: cityName, subType: 'AIRPORT' } });
      return response.data.data || [];
    } catch (error) {
      // Parser et notifier l'erreur à l'utilisateur
      refractHttpError(error);
      return [];
    }
  }
}

export const locationService = new LocationService();