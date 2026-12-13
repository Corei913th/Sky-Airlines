import { TravelClass, TripType } from "../types/flight.type";


export const travelClasses = [
  { value: TravelClass.ECONOMY, label: 'Économique' },
  { value: TravelClass.PREMIUM, label: 'Premium Économique' },
  { value: TravelClass.BUSINESS, label: 'Classe Affaires' },
  { value: TravelClass.FIRST, label: 'Première Classe' },
];

export const tripTypes = [
 { value: TripType.ROUND_TRIP, label: 'Aller-retour' },
  { value: TripType.ONE_WAY, label: 'Aller simple' },
  { value: TripType.MULTI_CITY, label: 'Multi-destinations' },
]
