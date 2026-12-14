'use client';

import { FormAlert } from '@/components/form-alert';
import { useState, type FormEvent } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { searchSchema, type SearchFlightsDto } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AirportCombobox, type AirportValue } from '@/components/airport-combobox';
import { PassengerSelector, type PassengerSelection } from '@/components/passenger-selector';
import { DateField } from '@/components/date-field';
import { DestinationIdeas } from './destination-ideas';
import { SearchBand } from './search-band';
import { toAirportValue } from '@/lib/airport-search';
import { cn } from '@/lib/utils';

// The examples are long: let them wrap instead of being truncated like a chosen city.
const PLACEHOLDER_STYLE =
  '[&_.truncate]:text-sm [&_.truncate]:whitespace-normal [&_.truncate]:text-gray-500';
type TripType = 'oneway' | 'roundtrip';
const TRIP_LABELS: Record<TripType, string> = { oneway: 'Aller simple', roundtrip: 'Aller-retour' };

export function FlightSearchForm({
  initial,
  onSubmit,
  showIdeas,
}: Readonly<{
  showIdeas: boolean;
  initial: Partial<SearchFlightsDto>;
  onSubmit: (dto: SearchFlightsDto) => void;
}>) {
  const [origin, setOrigin] = useState<AirportValue>(toAirportValue(initial.origin ?? ''));
  const [destination, setDestination] = useState<AirportValue>(
    toAirportValue(initial.destination ?? ''),
  );
  const [departureDate, setDepartureDate] = useState<string | undefined>(initial.departureDate);
  const [returnDate, setReturnDate] = useState<string | undefined>(initial.returnDate);
  const [tripType, setTripType] = useState<TripType>(initial.returnDate ? 'roundtrip' : 'oneway');
  const [passengers, setPassengers] = useState<PassengerSelection>({
    adults: initial.adults ?? 1,
    childAges: initial.childAges ?? [],
    cabinClass: initial.cabinClass ?? 'economy',
  });
  const [error, setError] = useState<string | null>(null);
  const [dateOpen, setDateOpen] = useState(false);

  function pickIdea(code: string, city: string) {
    setDestination({ code, label: `${city} (${code})` });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!departureDate) setDateOpen(true);
  }

  // A new choice makes the message about the previous one obsolete.
  function choose(set: (next: AirportValue) => void, next: AirportValue) {
    setError(null);
    set(next);
  }

  function swap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function changeTripType(next: TripType) {
    setTripType(next);
    if (next === 'oneway') setReturnDate(undefined);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = searchSchema.safeParse({
      origin: origin.code,
      destination: destination.code,
      departureDate,
      returnDate: tripType === 'roundtrip' ? returnDate : undefined,
      ...passengers,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Critères invalides.');
      return;
    }
    setError(null);
    onSubmit(parsed.data);
  }

  return (
    <>
      <SearchBand className="py-8 text-white">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Select value={tripType} onValueChange={(v) => changeTripType(v as TripType)}>
            <SelectTrigger className="h-11 w-48 rounded-lg border-2 border-white/30 text-white hover:bg-white/10">
              <SelectValue>{(v: TripType) => TRIP_LABELS[v]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="oneway">Aller simple</SelectItem>
              <SelectItem value="roundtrip">Aller-retour</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow-lg sm:flex-row sm:items-stretch">
            <AirportCombobox
              label="De"
              placeholder="ex. Douala"
              value={origin}
              onChange={(next) => choose(setOrigin, next)}
              allowGeolocation
              className={cn(
                'border-b border-gray-200 sm:border-r sm:border-b-0',
                !origin.code && PLACEHOLDER_STYLE,
              )}
            />

            <div className="relative flex items-center justify-center sm:-mx-4 sm:z-10">
              <button
                type="button"
                onClick={swap}
                aria-label="Inverser origine et destination"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white text-[#0b1b3a] shadow-md transition-all hover:bg-slate-200"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <AirportCombobox
              label="Vers"
              placeholder="ex. Paris"
              value={destination}
              onChange={(next) => choose(setDestination, next)}
              className={cn(
                'border-b border-gray-200 sm:border-r sm:border-b-0',
                !destination.code && PLACEHOLDER_STYLE,
              )}
            />

            <DateField
              label="Départ"
              value={departureDate}
              onChange={setDepartureDate}
              open={dateOpen}
              onOpenChange={setDateOpen}
              className="border-b border-gray-200 sm:border-r sm:border-b-0"
            />

            {tripType === 'roundtrip' && (
              <DateField
                label="Retour"
                value={returnDate}
                onChange={setReturnDate}
                minDate={departureDate}
                className="border-b border-gray-200 sm:border-r sm:border-b-0"
              />
            )}

            <PassengerSelector value={passengers} onChange={setPassengers} />
          </div>

          {error && <FormAlert>{error}</FormAlert>}

          <Button
            type="submit"
            className="h-14 w-full rounded-xl bg-white text-lg font-semibold text-[#0b1b3a] shadow-lg hover:bg-slate-200"
          >
            <Search className="h-5 w-5" />
            Rechercher des vols
          </Button>
        </form>
      </SearchBand>
      {showIdeas && (
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <DestinationIdeas originCode={origin.code} onPick={pickIdea} />
        </div>
      )}
    </>
  );
}
