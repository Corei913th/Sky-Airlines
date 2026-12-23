'use client';

import { useValidationText } from '@/lib/i18n/use-validation-text';
import { useTranslations } from 'next-intl';
import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from '@/i18n/navigation';
import { Search } from 'lucide-react';
import { searchSchema } from '@sky-airlines/contracts';
import { AirportCombobox, type AirportValue } from '@/components/airport-combobox';
import { DateField } from '@/components/date-field';
import { PassengerSelector, type PassengerSelection } from '@/components/passenger-selector';
import { FormAlert } from '@/components/form-alert';
import { PendingButton } from '@/components/pending-button';
import { ROUTES } from '@/constants/routes';
import { useSearchDestination } from './search-destination-provider';

export function HeroSearch() {
  const router = useRouter();
  const t = useTranslations('search');
  const text = useValidationText();
  const [pending, startTransition] = useTransition();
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
      setError(t('missing'));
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
    startTransition(() => router.push(`${ROUTES.flights}?${query}`));
  }

  return (
    <form
      id="search"
      onSubmit={handleSubmit}
      className="grid scroll-mt-24 grid-cols-1 gap-2 rounded-2xl border bg-white p-3 shadow-xl sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.7fr_1.3fr_auto] lg:items-center lg:p-2"
    >
      <AirportCombobox
        label={t('from')}
        placeholder={t('fromExample')}
        value={origin}
        onChange={setOrigin}
        allowGeolocation
        className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 active:bg-slate-200 lg:border-0 lg:px-3"
      />
      <AirportCombobox
        label={t('to')}
        placeholder={t('toExample')}
        value={destination}
        onChange={setDestination}
        className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 active:bg-slate-200 lg:border-0 lg:px-3"
      />
      <DateField
        label={t('departure')}
        value={departureDate}
        onChange={setDepartureDate}
        className="rounded-xl border border-slate-200 px-4 py-3 active:bg-slate-200 lg:border-0 lg:px-3"
      />
      <PassengerSelector
        value={passengers}
        onChange={setPassengers}
        className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 active:bg-slate-200 lg:border-0 lg:px-3"
      />
      <PendingButton
        pending={pending}
        pendingLabel={t('searching')}
        className="col-span-full h-12 rounded-lg bg-[#0b1b3a] px-6 text-base font-bold text-white hover:bg-[#0b1b3a]/90 active:scale-[0.98] motion-reduce:active:scale-100 lg:col-span-1"
      >
        <Search aria-hidden className="size-5" />
        {t('submit')}
      </PendingButton>
      {error && <FormAlert className="col-span-full">{text(error)}</FormAlert>}
    </form>
  );
}
