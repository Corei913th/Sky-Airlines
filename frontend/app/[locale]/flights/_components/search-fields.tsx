import { useTranslations } from 'next-intl';
import type { AirportValue } from '@/components/airport-combobox';
import { DateField } from '@/components/date-field';
import { PassengerSelector } from '@/components/passenger-selector';
import { TripType, type useSearchFields } from '../_lib/use-search-fields';
import { FIELD_DIVIDER, SearchAirport } from './search-airport';
import { SwapButton } from './swap-button';

export function SearchFields({
  fields,
  onChoose,
  dateOpen,
  onDateOpenChange,
}: Readonly<{
  fields: ReturnType<typeof useSearchFields>;
  onChoose: (set: (next: AirportValue) => void, next: AirportValue) => void;
  dateOpen: boolean;
  onDateOpenChange: (open: boolean) => void;
}>) {
  const t = useTranslations('search');
  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow-lg sm:flex-row sm:items-stretch">
      <SearchAirport
        label={t('from')}
        placeholder={t('fromExample')}
        value={fields.origin}
        onChange={(next) => onChoose(fields.setOrigin, next)}
        allowGeolocation
      />
      <SwapButton onClick={fields.swap} />
      <SearchAirport
        label={t('to')}
        placeholder={t('toExample')}
        value={fields.destination}
        onChange={(next) => onChoose(fields.setDestination, next)}
      />
      <DateField
        label={t('leave')}
        value={fields.departureDate}
        onChange={fields.setDepartureDate}
        open={dateOpen}
        onOpenChange={onDateOpenChange}
        className={FIELD_DIVIDER}
      />
      {fields.tripType === TripType.ROUND_TRIP && (
        <DateField
          label={t('return')}
          value={fields.returnDate}
          onChange={fields.setReturnDate}
          minDate={fields.departureDate}
          className={FIELD_DIVIDER}
        />
      )}
      <PassengerSelector value={fields.passengers} onChange={fields.setPassengers} side="bottom" />
    </div>
  );
}
