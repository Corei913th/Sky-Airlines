'use client';

import { useState } from 'react';
import { Building2, Locate, MapPin, Plane } from 'lucide-react';
import type { Place } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useSearchPlaces } from '@/hooks/queries/flights/use-search-places';
import { nearestAirport } from '@/lib/nearest-airport';
import { useToast } from '@/hooks/use-toast';
import { DESTINATIONS } from '@/constants/destinations';
import { cn } from '@/lib/utils';

export interface AirportValue {
  code: string;
  label: string;
}

interface AirportComboboxProps {
  label: string;
  placeholder: string;
  value: AirportValue;
  onChange: (next: AirportValue) => void;
  allowGeolocation?: boolean;
  className?: string;
}

// Fully controlled by `value` — the displayed label never lives in its own local state, so a
// parent swapping origin/destination (or restoring from the URL) can never desync code vs. label.
export function AirportCombobox({
  label,
  placeholder,
  value,
  onChange,
  allowGeolocation,
  className,
}: Readonly<AirportComboboxProps>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const { data: places, isFetching } = useSearchPlaces(debouncedQuery);
  const toast = useToast();

  function selectPlace(place: Place) {
    onChange({
      code: place.iataCode,
      label: `${place.cityName ?? place.name} (${place.iataCode})`,
    });
    setOpen(false);
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const airport = nearestAirport(position.coords.latitude, position.coords.longitude);
        onChange({ code: airport.iataCode, label: `${airport.cityName} (${airport.iataCode})` });
        setOpen(false);
      },
      () =>
        toast.error('Position indisponible. Autorisez la géolocalisation ou saisissez une ville.'),
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cn(
              'flex-1 px-6 py-5 text-left cursor-pointer transition-colors hover:bg-slate-200',
              className,
            )}
          />
        }
      >
        <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
        <span className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-gray-500" />
          <span
            className={cn(
              'truncate text-lg',
              value.label ? 'font-medium text-gray-900' : 'text-gray-500',
            )}
          >
            {value.label || placeholder}
          </span>
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0">
        <Command shouldFilter={false}>
          <CommandInput placeholder={placeholder} value={query} onValueChange={setQuery} />
          <CommandList>
            {isFetching && <CommandEmpty>Recherche…</CommandEmpty>}
            {!isFetching && places?.length === 0 && <CommandEmpty>Aucun résultat.</CommandEmpty>}
            {!query && (
              <CommandGroup heading="Villes proposées">
                {[{ code: 'DLA', city: 'Douala' }, ...DESTINATIONS].map(({ code, city }) => (
                  <CommandItem
                    key={code}
                    onSelect={() => {
                      onChange({ code, label: `${city} (${code})` });
                      setOpen(false);
                    }}
                  >
                    <Plane className="h-4 w-4 text-primary" />
                    {city} ({code})
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <CommandGroup>
              {places?.map((place) => (
                <CommandItem
                  key={`${place.type}-${place.iataCode}`}
                  onSelect={() => selectPlace(place)}
                >
                  {place.type === 'city' ? (
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Plane className="h-4 w-4 text-muted-foreground" />
                  )}
                  {place.name} ({place.iataCode})
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          {allowGeolocation && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="m-1 justify-start gap-2"
              onClick={useMyLocation}
            >
              <Locate className="h-4 w-4" />
              Utiliser ma position
            </Button>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
