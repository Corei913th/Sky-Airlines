'use client';

import { useState } from 'react';
import { Locate, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandInput, CommandList } from '@/components/ui/command';
import { AirportOptions, type AirportOption } from '@/components/airport-options';
import { suggestedOptions, useAirportOptions } from '@/hooks/use-airport-options';
import { airportLabel } from '@/lib/airport-search';
import { nearestAirport } from '@/lib/nearest-airport';
import { useToast } from '@/hooks/use-toast';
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
  const { options, isFetching, isError } = useAirportOptions(query);
  const toast = useToast();

  function choose({ code, city }: Pick<AirportOption, 'code' | 'city'>) {
    onChange({ code, label: airportLabel(city, code) });
    setQuery('');
    setOpen(false);
  }

  // Leaving the list with a name typed keeps the best match instead of losing it.
  function changeOpen(next: boolean) {
    if (!next && query.trim().length >= 3 && options[0]) choose(options[0]);
    setQuery('');
    setOpen(next);
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const airport = nearestAirport(position.coords.latitude, position.coords.longitude);
        choose({ code: airport.iataCode, city: airport.cityName });
      },
      () =>
        toast.error('Position indisponible. Autorisez la géolocalisation ou saisissez une ville.'),
    );
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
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
      <PopoverContent className="w-80 p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Ville, pays ou aéroport"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {query.trim() && !options.length && (
              <CommandEmpty>
                {isFetching
                  ? 'Recherche…'
                  : isError
                    ? 'Recherche indisponible. Essayez une grande ville proche.'
                    : 'Aucun résultat.'}
              </CommandEmpty>
            )}
            {query.trim() ? (
              <AirportOptions options={options} onSelect={choose} />
            ) : (
              <AirportOptions
                heading="Villes proposées"
                options={suggestedOptions}
                onSelect={choose}
              />
            )}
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
