import { useTranslations } from 'next-intl';
import type { PassengerProfile } from '@sky-airlines/contracts';
import type { TravellerField } from '@/components/traveller/traveller-fields';
import { Button } from '@/components/ui/button';

export function SavedTravellerValues({
  profile,
  held,
  onUnlock,
}: Readonly<{ profile: PassengerProfile; held: readonly TravellerField[]; onUnlock: () => void }>) {
  const { title, gender, dateOfBirth } = profile;
  const t = useTranslations('people');
  const common = useTranslations('common');
  const rows = [
    ['title', t('title_'), title && t(`title.${title}`)],
    ['firstName', t('firstName'), profile.firstName],
    ['lastName', t('lastName'), profile.lastName],
    ['dateOfBirth', t('birthDate'), dateOfBirth?.split('-').reverse().join('/')],
    ['gender', t('gender_'), gender && t(`gender.${gender}`)],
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
        {common('edit')}
      </Button>
    </div>
  );
}
