interface MajorAirport {
  iataCode: string;
  name: string;
  cityName: string;
  countryCode: string;
  lat: number;
  lon: number;
}

// Deliberately not a worldwide database: major hubs reachable from the platform's primary market
// (Cameroon/XAF), used only to pre-fill the origin field from "use my location" — not an
// authoritative airport directory. Extend this list if a market needs a closer hub.
const MAJOR_AIRPORTS: MajorAirport[] = [
  {
    iataCode: 'DLA',
    name: 'Douala International',
    cityName: 'Douala',
    countryCode: 'CM',
    lat: 4.0061,
    lon: 9.7195,
  },
  {
    iataCode: 'NSI',
    name: 'Yaoundé Nsimalen',
    cityName: 'Yaoundé',
    countryCode: 'CM',
    lat: 3.7223,
    lon: 11.5533,
  },
  {
    iataCode: 'GOU',
    name: 'Garoua International',
    cityName: 'Garoua',
    countryCode: 'CM',
    lat: 9.3357,
    lon: 13.3701,
  },
  {
    iataCode: 'BZV',
    name: 'Maya-Maya',
    cityName: 'Brazzaville',
    countryCode: 'CG',
    lat: -4.2517,
    lon: 15.2531,
  },
  {
    iataCode: 'FIH',
    name: "N'djili",
    cityName: 'Kinshasa',
    countryCode: 'CD',
    lat: -4.3858,
    lon: 15.4446,
  },
  {
    iataCode: 'LBV',
    name: "Léon-M'ba",
    cityName: 'Libreville',
    countryCode: 'GA',
    lat: 0.4586,
    lon: 9.4122,
  },
  {
    iataCode: 'BGF',
    name: "Bangui M'Poko",
    cityName: 'Bangui',
    countryCode: 'CF',
    lat: 4.3985,
    lon: 18.5188,
  },
  {
    iataCode: 'NDJ',
    name: "N'Djamena International",
    cityName: "N'Djamena",
    countryCode: 'TD',
    lat: 12.1337,
    lon: 15.0342,
  },
  {
    iataCode: 'SSG',
    name: 'Malabo International',
    cityName: 'Malabo',
    countryCode: 'GQ',
    lat: 3.7553,
    lon: 8.7085,
  },
  {
    iataCode: 'LOS',
    name: 'Murtala Muhammed',
    cityName: 'Lagos',
    countryCode: 'NG',
    lat: 6.5774,
    lon: 3.3212,
  },
  {
    iataCode: 'ABV',
    name: 'Nnamdi Azikiwe',
    cityName: 'Abuja',
    countryCode: 'NG',
    lat: 9.0068,
    lon: 7.2632,
  },
  {
    iataCode: 'ACC',
    name: 'Kotoka International',
    cityName: 'Accra',
    countryCode: 'GH',
    lat: 5.6052,
    lon: -0.1668,
  },
  {
    iataCode: 'ABJ',
    name: 'Félix-Houphouët-Boigny',
    cityName: 'Abidjan',
    countryCode: 'CI',
    lat: 5.2614,
    lon: -3.9263,
  },
  {
    iataCode: 'DKR',
    name: 'Blaise Diagne',
    cityName: 'Dakar',
    countryCode: 'SN',
    lat: 14.6708,
    lon: -17.0733,
  },
  {
    iataCode: 'COO',
    name: 'Cadjehoun',
    cityName: 'Cotonou',
    countryCode: 'BJ',
    lat: 6.3573,
    lon: 2.3844,
  },
  {
    iataCode: 'LFW',
    name: 'Lomé-Tokoin',
    cityName: 'Lomé',
    countryCode: 'TG',
    lat: 6.1656,
    lon: 1.2545,
  },
  {
    iataCode: 'OUA',
    name: 'Ouagadougou International',
    cityName: 'Ouagadougou',
    countryCode: 'BF',
    lat: 12.3532,
    lon: -1.5124,
  },
  {
    iataCode: 'BKO',
    name: 'Modibo Keïta',
    cityName: 'Bamako',
    countryCode: 'ML',
    lat: 12.5335,
    lon: -7.9497,
  },
  {
    iataCode: 'NIM',
    name: 'Diori Hamani',
    cityName: 'Niamey',
    countryCode: 'NE',
    lat: 13.4813,
    lon: 2.1834,
  },
  {
    iataCode: 'CAI',
    name: 'Cairo International',
    cityName: 'Cairo',
    countryCode: 'EG',
    lat: 30.1219,
    lon: 31.4056,
  },
  {
    iataCode: 'CMN',
    name: 'Mohammed V',
    cityName: 'Casablanca',
    countryCode: 'MA',
    lat: 33.3675,
    lon: -7.5898,
  },
  {
    iataCode: 'ALG',
    name: 'Houari Boumediene',
    cityName: 'Algiers',
    countryCode: 'DZ',
    lat: 36.6911,
    lon: 3.2154,
  },
  {
    iataCode: 'TUN',
    name: 'Tunis-Carthage',
    cityName: 'Tunis',
    countryCode: 'TN',
    lat: 36.851,
    lon: 10.2272,
  },
  {
    iataCode: 'NBO',
    name: 'Jomo Kenyatta',
    cityName: 'Nairobi',
    countryCode: 'KE',
    lat: -1.3192,
    lon: 36.9278,
  },
  {
    iataCode: 'ADD',
    name: 'Bole International',
    cityName: 'Addis Ababa',
    countryCode: 'ET',
    lat: 8.9778,
    lon: 38.7989,
  },
  {
    iataCode: 'JNB',
    name: 'O. R. Tambo',
    cityName: 'Johannesburg',
    countryCode: 'ZA',
    lat: -26.1392,
    lon: 28.246,
  },
  {
    iataCode: 'CPT',
    name: 'Cape Town International',
    cityName: 'Cape Town',
    countryCode: 'ZA',
    lat: -33.9715,
    lon: 18.6021,
  },
  {
    iataCode: 'CDG',
    name: 'Charles de Gaulle',
    cityName: 'Paris',
    countryCode: 'FR',
    lat: 49.0097,
    lon: 2.5479,
  },
  {
    iataCode: 'LHR',
    name: 'Heathrow',
    cityName: 'London',
    countryCode: 'GB',
    lat: 51.47,
    lon: -0.4543,
  },
  {
    iataCode: 'AMS',
    name: 'Schiphol',
    cityName: 'Amsterdam',
    countryCode: 'NL',
    lat: 52.3105,
    lon: 4.7683,
  },
  {
    iataCode: 'FRA',
    name: 'Frankfurt am Main',
    cityName: 'Frankfurt',
    countryCode: 'DE',
    lat: 50.0379,
    lon: 8.5622,
  },
  {
    iataCode: 'BRU',
    name: 'Brussels Airport',
    cityName: 'Brussels',
    countryCode: 'BE',
    lat: 50.9014,
    lon: 4.4844,
  },
  {
    iataCode: 'MAD',
    name: 'Adolfo Suárez Madrid-Barajas',
    cityName: 'Madrid',
    countryCode: 'ES',
    lat: 40.4983,
    lon: -3.5676,
  },
  {
    iataCode: 'IST',
    name: 'Istanbul Airport',
    cityName: 'Istanbul',
    countryCode: 'TR',
    lat: 41.2753,
    lon: 28.7519,
  },
  {
    iataCode: 'DXB',
    name: 'Dubai International',
    cityName: 'Dubai',
    countryCode: 'AE',
    lat: 25.2532,
    lon: 55.3657,
  },
  {
    iataCode: 'DOH',
    name: 'Hamad International',
    cityName: 'Doha',
    countryCode: 'QA',
    lat: 25.2731,
    lon: 51.6081,
  },
  {
    iataCode: 'JFK',
    name: 'John F. Kennedy',
    cityName: 'New York',
    countryCode: 'US',
    lat: 40.6413,
    lon: -73.7781,
  },
  {
    iataCode: 'YUL',
    name: 'Montréal-Trudeau',
    cityName: 'Montreal',
    countryCode: 'CA',
    lat: 45.4706,
    lon: -73.7408,
  },
];

const EARTH_RADIUS_KM = 6371;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestAirport(lat: number, lon: number): MajorAirport {
  return MAJOR_AIRPORTS.reduce((closest, airport) =>
    haversineKm(lat, lon, airport.lat, airport.lon) <
    haversineKm(lat, lon, closest.lat, closest.lon)
      ? airport
      : closest,
  );
}
