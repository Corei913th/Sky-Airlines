'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import type { OfferPassengerSlot, PassengerProfile } from '@sky-airlines/contracts';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { TravellerFields } from '@/components/traveller/traveller-fields';
import { ageHint } from '../_lib/age-on';
import type { BookingFormValues } from '../_lib/booking-form';
import { heldFields } from '../_lib/saved-profile';
import { SavedTravellerSelect } from './saved-traveller-select';
import { SavedTravellerValues } from './saved-traveller-values';
import { slotLabel } from '../_lib/slot-label';

type TravellerCardProps = Readonly<{
  index: number;
  slot: OfferPassengerSlot;
  profiles: PassengerProfile[];
  flightDate: string;
}>;

export function TravellerCard({ index, slot, profiles, flightDate }: TravellerCardProps) {
  const { control, setValue } = useFormContext<BookingFormValues>();
  const all = useWatch({ control, name: 'passengers' });
  const traveller = all[index];
  const profile = profiles.find((p) => p.id === traveller.profileId);
  const held = profile ? heldFields(profile) : [];

  return (
    <fieldset className="grid gap-4 rounded-xl border bg-card p-4 transition-shadow focus-within:shadow-md sm:p-5">
      <legend className="px-1 text-sm font-semibold">{slotLabel(slot, index)}</legend>
      {profiles.length > 0 && (
        <SavedTravellerSelect
          index={index}
          slot={slot}
          profiles={profiles}
          flightDate={flightDate}
        />
      )}
      <p className="text-xs text-muted-foreground">{ageHint(slot)}</p>
      {profile && traveller.locked && (
        <SavedTravellerValues
          profile={profile}
          held={held}
          onUnlock={() => setValue(`passengers.${index}.locked`, false)}
        />
      )}
      {!traveller.complete && traveller.locked && (
        <p className="text-sm font-medium text-primary">À compléter</p>
      )}
      {(!profile || !traveller.locked || !traveller.complete) && (
        <TravellerFields
          control={control}
          prefix={`passengers.${index}`}
          requireAll
          hide={profile && traveller.locked ? held : []}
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
            Enregistrer ce voyageur pour mes prochaines réservations
          </Label>
        </div>
      )}
    </fieldset>
  );
}
