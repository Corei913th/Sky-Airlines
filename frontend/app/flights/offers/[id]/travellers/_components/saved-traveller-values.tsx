import type { PassengerProfile } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { GENDER_LABELS, TITLE_LABELS } from '@/components/traveller/traveller-messages';

export function SavedTravellerValues({
  profile,
  onUnlock,
}: Readonly<{ profile: PassengerProfile; onUnlock: () => void }>) {
  const { title, gender, dateOfBirth } = profile;
  const rows = [
    ['Civilité', title && TITLE_LABELS[title as keyof typeof TITLE_LABELS]],
    ['Prénom', profile.firstName],
    ['Nom', profile.lastName],
    ['Date de naissance', dateOfBirth?.split('-').reverse().join('/')],
    ['Sexe', gender && GENDER_LABELS[gender]],
  ];

  return (
    <div className="space-y-3">
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <Button type="button" variant="outline" className="h-11" onClick={onUnlock}>
        Modifier
      </Button>
    </div>
  );
}
