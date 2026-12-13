'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { searchSchema } from '@sky-airlines/contracts';
import { AirportCombobox, type AirportValue } from '@/components/airport-combobox';
import { DateField } from '@/components/date-field';
import { PassengerSelector, type PassengerSelection } from '@/components/passenger-selector';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useSearchDestination } from './search-destination-provider';

export function HeroSearch() {
  const router = useRouter();
  const [origin, setOrigin] = useState<AirportValue>({ code: 'DLA', label: 'Douala (DLA)' });
  const [destination, setDestination] = useSearchDestination();
  const [departureDate, setDepartureDate] = useState<string>();
  const [passengers, setPassengers] = useState<PassengerSelection>({
    adults: 1,
    childAges: [],
    cabinClass: 'economy',
  });
  const [error, setError] = useState<string>();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const criteria = { origin: origin.code, destination: destination.code, departureDate };
    if (!criteria.origin || !criteria.destination || !departureDate) {
      setError('Indiquez le départ, la destination et la date.');
      return;
    }
    const parsed = searchSchema.safeParse({ ...criteria, ...passengers });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    const query = new URLSearchParams({
      ...criteria,
      departureDate,
      adults: String(passengers.adults),
      cabinClass: passengers.cabinClass,
    });
    if (passengers.childAges.length) query.set('childAges', passengers.childAges.join(','));
    router.push(`${ROUTES.flights}?${query}`);
  }

  return (
    <form
      id="search"
      onSubmit={handleSubmit}
      className="grid scroll-mt-24 grid-cols-2 rounded-2xl bg-white p-2 shadow-xl lg:grid-cols-[1fr_1fr_0.7fr_1.3fr_auto] lg:items-center"
    >
      <AirportCombobox
        label="De"
        placeholder="Départ"
        value={origin}
        onChange={setOrigin}
        allowGeolocation
        className="min-w-0 rounded-xl px-3 py-3"
      />
      <AirportCombobox
        label="Vers"
        placeholder="Destination"
        value={destination}
        onChange={setDestination}
        className="min-w-0 rounded-xl px-3 py-3"
      />
      <DateField
        label="Départ le"
        value={departureDate}
        onChange={setDepartureDate}
        className="rounded-xl px-3 py-3"
      />
      <PassengerSelector
        value={passengers}
        onChange={setPassengers}
        className="min-w-0 rounded-xl px-3 py-3"
      />
      <Button type="submit" className="col-span-2 h-12 rounded-xl px-6 text-base lg:col-span-1">
        <Search className="h-5 w-5" />
        Rechercher
      </Button>
      {error && (
        <p role="alert" className="col-span-full px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
