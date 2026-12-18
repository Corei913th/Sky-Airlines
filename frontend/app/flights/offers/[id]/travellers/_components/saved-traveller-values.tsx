import type { PassengerProfile } from '@sky-airlines/contracts';
import type { TravellerField } from '@/components/traveller/traveller-fields';
import { Button } from '@/components/ui/button';
import { GENDER_LABELS, TITLE_LABELS } from '@/components/traveller/traveller-messages';

export function SavedTravellerValues({
  profile,
  held,
  onUnlock,
}: Readonly<{ profile: PassengerProfile; held: readonly TravellerField[]; onUnlock: () => void }>) {
  const { title, gender, dateOfBirth } = profile;
  const rows = [
    ['title', 'Civilité', title && (title === 'MS' ? 'Madame' : TITLE_LABELS[title])],
    ['firstName', 'Prénom', profile.firstName],
    ['lastName', 'Nom', profile.lastName],
    ['dateOfBirth', 'Date de naissance', dateOfBirth?.split('-').reverse().join('/')],
    ['gender', 'Sexe', gender && GENDER_LABELS[gender]],
  ] as const;

  return (
    <div className="space-y-3">
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
        {rows
          .filter(([field]) => held.includes(field))
          .map(([, label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
      </dl>
      <Button type="button" variant="outline" className="h-12" onClick={onUnlock}>
        Modifier
      </Button>
    </div>
  );
}
