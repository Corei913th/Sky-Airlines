'use client';

import { useValidationText } from '@/lib/i18n/use-validation-text';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import type { SearchFlightsDto } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import type { AirportValue } from '@/components/airport-combobox';
import { useSearchFields } from '../_lib/use-search-fields';
import { DestinationIdeas } from './destination-ideas';
import { SearchFields } from './search-fields';
import { SearchBand } from './search-band';
import { SearchSubmitBar } from './search-submit-bar';
import { TripTypeSelect } from './trip-type-select';

export function FlightSearchForm({
  initial,
  onSubmit,
  showIdeas,
}: Readonly<{
  showIdeas: boolean;
  initial: Partial<SearchFlightsDto>;
  onSubmit: (dto: SearchFlightsDto) => void;
}>) {
  const fields = useSearchFields(initial);
  const t = useTranslations('search');
  const text = useValidationText();
  const [error, setError] = useState<string | null>(null);
  const [dateOpen, setDateOpen] = useState(false);

  function pickIdea(code: string, city: string) {
    fields.setDestination({ code, label: `${city} (${code})` });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!fields.departureDate) setDateOpen(true);
  }

  // A new choice makes the message about the previous one obsolete.
  function choose(set: (next: AirportValue) => void, next: AirportValue) {
    setError(null);
    set(next);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = fields.parse();
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t('invalid'));
      return;
    }
    setError(null);
    onSubmit(parsed.data);
  }

  return (
    <>
      <SearchBand className="pt-6 pb-28 text-white lg:py-8">
        <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-6">
          <TripTypeSelect value={fields.tripType} onChange={fields.changeTripType} />

          <SearchFields
            fields={fields}
            onChoose={choose}
            dateOpen={dateOpen}
            onDateOpenChange={setDateOpen}
          />

          {error && <FormAlert>{text(error)}</FormAlert>}
          <SearchSubmitBar />
        </form>
      </SearchBand>
      {showIdeas && (
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <DestinationIdeas originCode={fields.origin.code} onPick={pickIdea} />
        </div>
      )}
    </>
  );
}
