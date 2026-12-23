import { useTranslations } from 'next-intl';
import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import { Pencil, Trash2 } from 'lucide-react';
import type { PassengerProfile } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type TravellerCardProps = Readonly<{
  passenger: PassengerProfile;
  onEdit: () => void;
  onDelete: () => void;
}>;

const formatBirthDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(INTL_LOCALES[pageLocale()], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export function TravellerCard({ passenger, onEdit, onDelete }: TravellerCardProps) {
  const t = useTranslations('travellers');
  const people = useTranslations('people');
  const common = useTranslations('common');
  const { firstName, lastName, title, dateOfBirth, gender } = passenger;
  const incomplete = !title || !dateOfBirth || !gender;
  const details = [
    title && people(`title.${title}`),
    dateOfBirth && formatBirthDate(dateOfBirth),
    gender && people(`gender.${gender}`),
  ].filter(Boolean);
  const fullName = `${firstName} ${lastName}`;

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-lg font-semibold">{fullName}</p>
          {incomplete && (
            <Badge
              variant="outline"
              className="border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
            >
              {t('todo')}
            </Badge>
          )}
        </div>
        {details.length > 0 && <p className="text-base text-foreground">{details.join(' · ')}</p>}
        {incomplete && <p className="text-sm text-muted-foreground">{t('askedAtBooking')}</p>}
      </div>
      <div className="flex gap-2 sm:shrink-0">
        <Button
          variant="outline"
          className="h-12 flex-1 active:scale-[0.98] sm:flex-none"
          aria-label={t('editName', { name: fullName })}
          onClick={onEdit}
        >
          <Pencil aria-hidden />
          {common('edit')}
        </Button>
        <Button
          variant="destructive"
          className="h-12 flex-1 active:scale-[0.98] sm:flex-none"
          aria-label={t('deleteName', { name: fullName })}
          onClick={onDelete}
        >
          <Trash2 aria-hidden />
          {common('delete')}
        </Button>
      </div>
    </div>
  );
}
