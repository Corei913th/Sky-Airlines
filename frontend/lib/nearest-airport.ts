import { AIRPORTS, type Airport } from '@/constants/airports';

const EARTH_RADIUS_KM = 6371;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestAirport(lat: number, lon: number): Airport {
  return AIRPORTS.reduce((closest, airport) =>
    haversineKm(lat, lon, airport.lat, airport.lon) <
    haversineKm(lat, lon, closest.lat, closest.lon)
      ? airport
      : closest,
  );
}
