'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import {
  PassengerSlotType,
  type OfferPassengerSlot,
  type PassengerProfile,
} from '@sky-airlines/contracts';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { TravellerFields } from '@/components/traveller/traveller-fields';
import { ageHint } from '../_lib/age-on';
import type { BookingFormValues } from '../_lib/booking-form';
import { heldFields } from '../_lib/saved-profile';
import { SavedTravellerSelect } from './saved-traveller-select';
import { SavedTravellerValues } from './saved-traveller-values';
import { UseMyInfoButton } from './use-my-info-button';

type TravellerCardProps = Readonly<{
  index: number;
  slot: OfferPassengerSlot;
  profiles: PassengerProfile[];
  flightDate: string;
  last: boolean;
  onContinue: () => void;
}>;

// Age the calendar assumes for an adult: it only picks the first year shown.
const ADULT_VIEW_AGE = 30;

export function TravellerCard(props: TravellerCardProps) {
  const { index, slot, profiles, flightDate, last, onContinue } = props;
  const t = useTranslations('travellers');
  const offer = useTranslations('offer');
  const { control, setValue } = useFormContext<BookingFormValues>();
  const all = useWatch({ control, name: 'passengers' });
  const traveller = all[index];
  const profile = profiles.find((p) => p.id === traveller.profileId);
  const held = profile ? heldFields(profile) : [];

  return (
    <div className="grid gap-4">
      {index === 0 && !profile && slot.type === PassengerSlotType.ADULT && <UseMyInfoButton />}
      {profiles.length > 0 && (
        <SavedTravellerSelect
          index={index}
          slot={slot}
          profiles={profiles}
          flightDate={flightDate}
        />
      )}
      <p className="text-xs text-muted-foreground">{ageHint(t, slot)}</p>
      {profile && traveller.locked && (
        <SavedTravellerValues
          profile={profile}
          held={held}
          onUnlock={() => setValue(`passengers.${index}.locked`, false)}
        />
      )}
      {!traveller.complete && traveller.locked && (
        <p className="text-sm font-medium text-primary">{t('todo')}</p>
      )}
      {(!profile || !traveller.locked || !traveller.complete) && (
        <TravellerFields
          control={control}
          prefix={`passengers.${index}`}
          requireAll
          hide={profile && traveller.locked ? held : []}
          birthYearHint={new Date(flightDate).getFullYear() - (slot.age ?? ADULT_VIEW_AGE)}
        />
      )}
      {!profile && (
        <div className="flex min-h-11 items-center gap-3">
          <Checkbox
            id={`save-${index}`}
            checked={traveller.save}
            onCheckedChange={(checked) => setValue(`passengers.${index}.save`, checked)}
          />
          <Label htmlFor={`save-${index}`} className="cursor-pointer">
            {t('save')}
          </Label>
        </div>
      )}
      <Button type="button" className="h-12 justify-self-end px-5" onClick={onContinue}>
        {last ? t('validate') : offer('continue')}
        {last ? <Check aria-hidden /> : <ArrowRight aria-hidden />}
      </Button>
    </div>
  );
}
