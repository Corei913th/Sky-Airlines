import { useTranslations } from 'next-intl';
import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import { Link } from '@/i18n/navigation';
import { ArrowRight, Ban, Search, SearchX, TimerOff } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { ApiError } from '@/lib/api-error';
import { expiredSearchUrl } from '../_lib/expired-search-url';
import { OutcomeBlock } from './outcome-block';

const MAIN = 'h-12 text-base font-bold';

type ClosedViewProps = {
  kind: 'NOT_FOUND' | 'EXPIRED' | 'RATE_EXPIRED' | 'CANCELLED';
  booking?: Booking;
  error?: unknown;
  onRetry?: () => void;
};

const NOT_FOUND = 404;

export function ClosedView({ kind, booking, error, onRetry }: Readonly<ClosedViewProps>) {
  const t = useTranslations('booking');
  const common = useTranslations('common');
  if (kind === 'NOT_FOUND') {
    const missing = (error as ApiError | undefined)?.status === NOT_FOUND;
    return (
      <OutcomeBlock
        tone="red"
        icon={SearchX}
        title={missing ? t('missing') : t('loadFailed')}
        description={missing ? t('missingText') : t('loadText')}
      >
        {!missing && (
          <Button className={MAIN} onClick={onRetry}>
            {common('retry')}
          </Button>
        )}
        <Button
          className={MAIN}
          variant={missing ? 'default' : 'outline'}
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          {common('seeTrips')}
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    );
  }

  if (kind === 'CANCELLED') {
    return (
      <OutcomeBlock
        icon={Ban}
        title={
          booking?.cancelledAt
            ? t('cancelledOn', {
                day: new Date(booking.cancelledAt).toLocaleDateString(INTL_LOCALES[pageLocale()], {
                  day: 'numeric',
                  month: 'long',
                }),
              })
            : t('cancelled')
        }
        description={t('noCharge')}
      >
        <Button className={MAIN} nativeButton={false} render={<Link href={ROUTES.flights} />}>
          {common('searchFlight')}
          <Search aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    );
  }

  const rate = kind === 'RATE_EXPIRED';
  return (
    <OutcomeBlock
      tone="amber"
      icon={TimerOff}
      title={t(rate ? 'rateExpired' : 'expired')}
      description={t('expiredText')}
    >
      <Button
        className={MAIN}
        nativeButton={false}
        render={<Link href={booking ? expiredSearchUrl(booking) : ROUTES.flights} />}
      >
        {t('searchAgain')}
        <Search aria-hidden className="size-5" />
      </Button>
    </OutcomeBlock>
  );
}
