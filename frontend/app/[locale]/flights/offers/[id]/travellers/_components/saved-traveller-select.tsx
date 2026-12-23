'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import type { OfferPassengerSlot, PassengerProfile } from '@sky-airlines/contracts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldShell } from '@/components/traveller/field-shell';
import { ageProblem } from '../_lib/age-on';
import { emptyTraveller, type BookingFormValues } from '../_lib/booking-form';
import { fromProfile } from '../_lib/saved-profile';

const NEW_TRAVELLER = 'new';

type SavedTravellerSelectProps = Readonly<{
  index: number;
  slot: OfferPassengerSlot;
  profiles: PassengerProfile[];
  flightDate: string;
}>;

export function SavedTravellerSelect({
  index,
  slot,
  profiles,
  flightDate,
}: SavedTravellerSelectProps) {
  const t = useTranslations('travellers');
  const { control, setValue, clearErrors } = useFormContext<BookingFormValues>();
  const all = useWatch({ control, name: 'passengers' });
  const current = all[index].profileId;
  const taken = new Set(all.map((p) => p.profileId));
  const offered = profiles.filter((p) => !taken.has(p.id) || p.id === current);
  const doesNotFit = (p: PassengerProfile) =>
    Boolean(p.dateOfBirth && ageProblem(slot, p.dateOfBirth, flightDate));

  function choose(id: string | null) {
    const chosen = profiles.find((p) => p.id === id);
    clearErrors(`passengers.${index}`);
    setValue(`passengers.${index}`, chosen ? fromProfile(chosen) : emptyTraveller());
  }

  return (
    <FieldShell label={t('saved')} htmlFor={`saved-${index}`}>
      <Select value={current ?? null} onValueChange={choose}>
        <SelectTrigger id={`saved-${index}`}>
          <SelectValue>
            {(id: string | null) => {
              const chosen = profiles.find((p) => p.id === id);
              return chosen ? `${chosen.firstName} ${chosen.lastName}` : t('chooseSaved');
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NEW_TRAVELLER}>{t('newOne')}</SelectItem>
          {offered.map((p) => (
            <SelectItem key={p.id} value={p.id} disabled={doesNotFit(p)}>
              {p.firstName} {p.lastName}
              {doesNotFit(p) && ` · ${t('unfit')}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}
