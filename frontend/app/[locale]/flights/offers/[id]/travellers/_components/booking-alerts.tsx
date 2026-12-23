import type { Money } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import type { Outcome } from '../_lib/booking-outcome';
import { PriceChangedNotice } from './price-changed-notice';

type BookingAlertsProps = Readonly<{
  outcome: Outcome | undefined;
  total: Money;
  resultsHref: string;
  pending: boolean;
  onAccept: (total: Money) => void;
}>;

export function BookingAlerts({
  outcome,
  total,
  resultsHref,
  pending,
  onAccept,
}: BookingAlertsProps) {
  if (outcome?.kind === 'price') {
    const next = outcome.total;
    return (
      <PriceChangedNotice
        before={total}
        after={next}
        resultsHref={resultsHref}
        disabled={pending}
        onAccept={() => onAccept(next)}
      />
    );
  }
  if (outcome?.kind === 'mismatch') {
    return (
      <FormAlert>
        Les voyageurs ne correspondent pas à cette offre : vérifiez les dates de naissance.
      </FormAlert>
    );
  }
  if (outcome?.kind === 'seat') {
    return (
      <FormAlert>
        Un siège choisi n’est plus disponible. Choisissez-en un autre, ou continuez sans siège.
      </FormAlert>
    );
  }
  if (outcome?.kind === 'failed') {
    return (
      <FormAlert>
        La réservation n’a pas pu être créée. Vos informations sont conservées, réessayez.
      </FormAlert>
    );
  }
  return null;
}
