'use client';

import { useState, type FormEvent } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { searchSchema, type SearchFlightsDto } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { cn } from '@/lib/utils';

const EMPTY_AIRPORT: AirportValue = { code: '', label: '' };
// The examples are long: let them wrap instead of being truncated like a chosen city.
const PLACEHOLDER_STYLE =
  '[&_.truncate]:text-sm [&_.truncate]:whitespace-normal [&_.truncate]:text-gray-500';
type TripType = 'oneway' | 'roundtrip';
const TRIP_LABELS: Record<TripType, string> = { oneway: 'Aller simple', roundtrip: 'Aller-retour' };

export function FlightSearchForm({
  initial,
  onSubmit,
}: Readonly<{
  initial: Partial<SearchFlightsDto>;
  onSubmit: (dto: SearchFlightsDto) => void;
}>) {
  const [origin, setOrigin] = useState<AirportValue>(
    initial.origin ? { code: initial.origin, label: initial.origin } : EMPTY_AIRPORT,
  );
  const [destination, setDestination] = useState<AirportValue>(
    initial.destination ? { code: initial.destination, label: initial.destination } : EMPTY_AIRPORT,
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
    <Card className="overflow-hidden rounded-2xl border-0 bg-linear-to-br from-primary to-blue-900 text-white shadow-2xl">
      <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
        <Select value={tripType} onValueChange={(v) => changeTripType(v as TripType)}>
          <SelectTrigger className="h-11 w-48 rounded-lg border-2 border-white/30 text-white hover:bg-blue-900/70">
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
            placeholder="D’où partez-vous ? (ex. Douala)"
            value={origin}
            onChange={setOrigin}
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
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white text-primary shadow-md transition-all hover:bg-blue-50"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          <AirportCombobox
            label="Vers"
            placeholder="Où allez-vous ? (ex. Paris)"
            value={destination}
            onChange={setDestination}
            className={cn(
              'border-b border-gray-200 sm:border-r sm:border-b-0',
              !destination.code && PLACEHOLDER_STYLE,
            )}
          />

          <DateField
            label={departureDate ? 'Départ' : 'Départ (ex. 15 janv.)'}
            value={departureDate}
            onChange={setDepartureDate}
            className="border-b border-gray-200 sm:border-r sm:border-b-0"
          />

          {tripType === 'roundtrip' && (
            <DateField
              label={returnDate ? 'Retour' : 'Retour (ex. 29 janv.)'}
              value={returnDate}
              onChange={setReturnDate}
              minDate={departureDate}
              className="border-b border-gray-200 sm:border-r sm:border-b-0"
            />
          )}

          <PassengerSelector value={passengers} onChange={setPassengers} />
        </div>

        {error && <p className="text-sm text-red-100">{error}</p>}

        <Button
          type="submit"
          className="h-14 w-full rounded-xl bg-white text-lg font-semibold text-primary shadow-lg hover:bg-blue-50"
        >
          <Search className="h-5 w-5" />
          Rechercher des vols
        </Button>
      </form>
    </Card>
  );
}
