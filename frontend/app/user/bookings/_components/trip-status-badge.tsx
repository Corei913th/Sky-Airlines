import { Ban, CheckCircle2, Clock, Hourglass, TimerOff, TriangleAlert } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Booking, BookingStatus } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// date-fns pattern, e.g. "14 h 05"
const HOUR_FORMAT = "H 'h' mm";

const AMBER =
  'border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200';
const GREEN =
  'border-green-600/30 bg-green-100 text-green-800 dark:border-green-500/30 dark:bg-green-500/15 dark:text-green-300';

const BADGES = {
  PENDING: { label: 'En attente de paiement', icon: Clock, variant: 'outline', tone: AMBER },
  CONFIRMING: { label: 'Confirmation en cours', icon: Hourglass, variant: 'outline', tone: '' },
  CONFIRMED: { label: 'Confirmée', icon: CheckCircle2, variant: 'outline', tone: GREEN },
  FAILED: { label: 'Billet non émis', icon: TriangleAlert, variant: 'destructive', tone: '' },
  CANCELLED: { label: 'Annulée', icon: Ban, variant: 'outline', tone: '' },
  EXPIRED: { label: 'Expirée', icon: TimerOff, variant: 'outline', tone: '' },
} as const;

function detailOf({ expiresAt, reference }: Booking, status: BookingStatus) {
  if (status === 'PENDING' && expiresAt) {
    return `Tarif valable jusqu’à ${format(new Date(expiresAt), HOUR_FORMAT, { locale: fr })}`;
  }
  if (status === 'CONFIRMED' && reference) return `Référence ${reference}`;
  return null;
}

export function TripStatusBadge({
  booking,
  status,
}: Readonly<{ booking: Booking; status: BookingStatus }>) {
  const { label, icon: Icon, variant, tone } = BADGES[status];
  const detail = detailOf(booking, status);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Badge
        variant={variant}
        className={cn('h-7 gap-1.5 px-3 text-sm font-semibold [&>svg]:size-4!', tone)}
      >
        <Icon aria-hidden />
        {label}
      </Badge>
      {detail && (
        <span className="inline-flex h-7 items-center text-sm font-medium text-foreground">
          {detail}
        </span>
      )}
    </div>
  );
}
