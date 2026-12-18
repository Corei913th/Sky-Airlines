import type { PassengerProfile } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GENDER_LABELS, TITLE_LABELS } from '@/components/traveller/traveller-messages';

type TravellerCardProps = Readonly<{
  passenger: PassengerProfile;
  onEdit: () => void;
  onDelete: () => void;
}>;

// MS is not offered any more but old profiles may hold it.
const TITLES: Record<string, string | undefined> = { ...TITLE_LABELS, MS: 'Madame' };

const formatBirthDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export function TravellerCard({ passenger, onEdit, onDelete }: TravellerCardProps) {
  const { firstName, lastName, title, dateOfBirth, gender } = passenger;
  const incomplete = !title || !dateOfBirth || !gender;
  const details = [
    title && TITLES[title],
    dateOfBirth && formatBirthDate(dateOfBirth),
    gender && GENDER_LABELS[gender],
  ].filter(Boolean);
  const fullName = `${firstName} ${lastName}`;

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-semibold">{fullName}</p>
          {incomplete && <Badge variant="outline">À compléter</Badge>}
        </div>
        {details.length > 0 && (
          <p className="text-sm text-muted-foreground">{details.join(' · ')}</p>
        )}
        {incomplete && (
          <p className="text-sm text-muted-foreground">
            Ces informations sont demandées à la réservation.
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="h-11 flex-1 sm:flex-none"
          aria-label={`Modifier ${fullName}`}
          onClick={onEdit}
        >
          Modifier
        </Button>
        <Button
          variant="destructive"
          className="h-11 flex-1 sm:flex-none"
          aria-label={`Supprimer ${fullName}`}
          onClick={onDelete}
        >
          Supprimer
        </Button>
      </div>
    </div>
  );
}
