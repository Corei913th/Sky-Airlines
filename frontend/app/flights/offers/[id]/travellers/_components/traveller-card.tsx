'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import type { OfferPassengerSlot, PassengerProfile } from '@sky-airlines/contracts';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldShell } from '@/components/traveller/field-shell';
import { TravellerFields } from '@/components/traveller/traveller-fields';
import { ageProblem } from '../_lib/age-on';
import {
  emptyTraveller,
  fromProfile,
  missingFields,
  type BookingFormValues,
} from '../_lib/booking-form';
import { SavedTravellerValues } from './saved-traveller-values';
import { slotLabel } from '../_lib/slot-label';

const NEW_TRAVELLER = 'new';

type TravellerCardProps = Readonly<{
  index: number;
  slot: OfferPassengerSlot;
  profiles: PassengerProfile[];
  flightDate: string;
}>;

export function TravellerCard({ index, slot, profiles, flightDate }: TravellerCardProps) {
  const { control, setValue, clearErrors } = useFormContext<BookingFormValues>();
  const all = useWatch({ control, name: 'passengers' });
  const traveller = all[index];
  const profile = profiles.find((p) => p.id === traveller.profileId);
  const missing = profile ? missingFields(profile) : [];
  const taken = new Set(all.map((p) => p.profileId));
  const offered = profiles.filter((p) => !taken.has(p.id) || p.id === traveller.profileId);

  function choose(id: string | null) {
    const chosen = profiles.find((p) => p.id === id);
    clearErrors(`passengers.${index}`);
    setValue(`passengers.${index}`, chosen ? fromProfile(chosen) : emptyTraveller());
  }

  const doesNotFit = (p: PassengerProfile) =>
    Boolean(p.dateOfBirth && ageProblem(slot, p.dateOfBirth, flightDate));

  return (
    <fieldset className="grid gap-4 rounded-xl border bg-card p-4 transition-shadow focus-within:shadow-md sm:p-5">
      <legend className="px-1 text-sm font-semibold">{slotLabel(slot, index)}</legend>
      {profiles.length > 0 && (
        <FieldShell label="Voyageur enregistré" htmlFor={`saved-${index}`}>
          <Select value={traveller.profileId ?? null} onValueChange={choose}>
            <SelectTrigger id={`saved-${index}`} className="h-11 w-full">
              <SelectValue>
                {(id: string | null) => {
                  const chosen = profiles.find((p) => p.id === id);
                  return chosen
                    ? `${chosen.firstName} ${chosen.lastName}`
                    : 'Choisir un voyageur enregistré';
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NEW_TRAVELLER}>Nouveau voyageur</SelectItem>
              {offered.map((p) => (
                <SelectItem key={p.id} value={p.id} disabled={doesNotFit(p)}>
                  {p.firstName} {p.lastName}
                  {doesNotFit(p) && ' · Âge incompatible'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldShell>
      )}
      {profile && traveller.locked ? (
        <SavedTravellerValues
          profile={profile}
          onUnlock={() => setValue(`passengers.${index}.locked`, false)}
        />
      ) : (
        <>
          {missing.length > 0 && (
            <p className="text-sm font-medium text-primary">À compléter : {missing.join(', ')}.</p>
          )}
          <TravellerFields control={control} prefix={`passengers.${index}`} requireAll />
        </>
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
