import { Ban, CheckCircle2, Clock, Hourglass, TimerOff, TriangleAlert } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Booking, BookingStatus } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';

// date-fns pattern, e.g. "14 h 05"
const HOUR_FORMAT = "H 'h' mm";

const BADGES = {
  PENDING: { label: 'En attente de paiement', icon: Clock, variant: 'secondary' },
  CONFIRMING: { label: 'Confirmation en cours', icon: Hourglass, variant: 'outline' },
  CONFIRMED: { label: 'Confirmée', icon: CheckCircle2, variant: 'default' },
  FAILED: { label: 'Billet non émis', icon: TriangleAlert, variant: 'destructive' },
  CANCELLED: { label: 'Annulée', icon: Ban, variant: 'outline' },
  EXPIRED: { label: 'Expirée', icon: TimerOff, variant: 'outline' },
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
  const { label, icon: Icon, variant } = BADGES[status];
  const detail = detailOf(booking, status);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Badge variant={variant}>
        <Icon aria-hidden />
        {label}
      </Badge>
      {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
    </div>
  );
}
