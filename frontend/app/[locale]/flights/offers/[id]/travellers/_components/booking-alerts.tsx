import { useTranslations } from 'next-intl';
import type { Money } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import { OutcomeKind, type Outcome } from '../_lib/booking-outcome';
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
  const t = useTranslations('travellers');
  if (outcome?.kind === OutcomeKind.PRICE) {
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
  if (outcome?.kind === OutcomeKind.MISMATCH) {
    return <FormAlert>{t('mismatch')}</FormAlert>;
  }
  if (outcome?.kind === OutcomeKind.SEAT) {
    return <FormAlert>{t('seatTaken')}</FormAlert>;
  }
  if (outcome?.kind === OutcomeKind.BAGGAGE) {
    return <FormAlert>{t('baggageGone')}</FormAlert>;
  }
  if (outcome?.kind === OutcomeKind.FAILED) {
    return <FormAlert>{t('failed')}</FormAlert>;
  }
  return null;
}
