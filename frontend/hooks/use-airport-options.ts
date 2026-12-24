import type { AirportOption } from '@/components/airport-options';
import { AIRPORTS, type Airport } from '@/constants/airports';
import { useSearchPlaces } from '@/hooks/queries/flights/use-search-places';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { searchAirports } from '@/lib/airport-search';
import { countryName } from '@/lib/i18n/country-name';
import { PlaceType } from '@sky-airlines/contracts';

const SUGGESTED = ['DLA', 'NSI', 'CDG', 'BRU', 'IST', 'DXB', 'ABJ', 'DSS', 'CMN'];

const toOption = ({ iataCode, cityName, countryCode, name }: Airport): AirportOption => ({
  code: iataCode,
  city: cityName,
  title: `${cityName}, ${countryName(countryCode)}`,
  detail: `${name} · ${iataCode}`,
});

export const suggestedOptions = () =>
  SUGGESTED.flatMap((code) => AIRPORTS.filter((airport) => airport.iataCode === code)).map(
    toOption,
  );

// Known hubs answer at once; the place search adds everything else a moment later.
export function useAirportOptions(query: string) {
  const debounced = useDebouncedValue(query, 300);
  const { data: places, isFetching, isError } = useSearchPlaces(debounced);
  const local = searchAirports(query).slice(0, 6).map(toOption);
  const remote = (debounced === query ? (places ?? []) : [])
    .filter((place) => !local.some(({ code }) => code === place.iataCode))
    .map((place) => ({
      code: place.iataCode,
      city: place.cityName ?? place.name,
      title: place.name,
      detail: `${place.cityName ?? place.name} · ${place.iataCode}`,
      isCity: place.type === PlaceType.CITY,
    }));
  return { options: [...local, ...remote], isFetching, isError };
}
