import { AIRPORTS, type Airport } from '@/constants/airports';

const countries = new Intl.DisplayNames(['fr'], { type: 'region' });

export const countryName = (countryCode: string) => countries.of(countryCode) ?? countryCode;

export const airportLabel = (city: string, code: string) => `${city} (${code})`;

export function toAirportValue(code: string) {
  const airport = AIRPORTS.find((candidate) => candidate.iataCode === code);
  return { code, label: airport ? airportLabel(airport.cityName, code) : code };
}

// Without accents or punctuation: "yaounde" finds Yaoundé, "Paris, France" finds Paris.
const normalise = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .toLowerCase();

/** Hubs matching every typed word in their city, airport, country or code; cities first. */
export function searchAirports(query: string): Airport[] {
  const typed = normalise(query);
  if (!typed) return [];
  const words = typed.split(' ');
  return AIRPORTS.filter((airport) => {
    const { cityName, name, countryCode, iataCode } = airport;
    const text = normalise(`${cityName} ${name} ${countryName(countryCode)} ${iataCode}`);
    return words.every((word) => text.includes(word));
  }).sort(
    (a, b) =>
      Number(normalise(b.cityName).startsWith(words[0])) -
      Number(normalise(a.cityName).startsWith(words[0])),
  );
}
