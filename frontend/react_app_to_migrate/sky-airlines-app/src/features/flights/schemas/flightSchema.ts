import z from "zod";
import { TravelClass, TripType } from "../types/flight.type";


export const searchFlightSchema = z
  .object({
    tripType: z.enum(Object.values(TripType), {
      message: 'Sélectionnez un type de voyage',
    }),
    originLocationCode: z.string({ message: "Veuillez saisir une ville de départ" }),
    destinationLocationCode: z.string({ message: "Veuillez saisir une ville d'arrivée" }),
    departureDate: z.date({ message: "Veuillez sélectionner une date de départ" }),
    returnDate: z.date().optional(),
    adults: z
      .number({ message: 'Nombre invalide' })
      .min(1, { message: 'Min 1' })
      .max(9, { message: 'Max 9' }),
    children: z
      .number({ message: 'Nombre invalide' })
      .min(0, { message: 'Min 0' })
      .max(9, { message: 'Max 9' }),
    infants: z
      .number({ message: 'Nombre invalide' })
      .min(0, { message: 'Min 0' })
      .max(9, { message: 'Max 9' }),
    travelClass: z.enum(Object.values(TravelClass), {
      message: 'Sélectionnez une classe',
    }),
    nearbyAirportsFrom: z.boolean().optional(),
    nearbyAirportsTo: z.boolean().optional(),
    directFlights: z.boolean().optional(),
  })

  .refine(
    (vals) => vals.tripType === TripType.ONE_WAY || !!vals.returnDate,
    {
      message: 'Veuillez sélectionner une date de retour',
      path: ['returnDate'],
    }
  );

  export type searchFlightDTO = z.infer<typeof searchFlightSchema>