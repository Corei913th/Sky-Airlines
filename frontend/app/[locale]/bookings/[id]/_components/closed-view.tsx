import { useTranslations } from 'next-intl';
import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import { Link } from '@/i18n/navigation';
import { ArrowRight, Ban, Search, SearchX, TimerOff } from 'lucide-react';
import { type Booking, BookingPayment } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { ApiError } from '@/lib/api-error';
import { expiredSearchUrl } from '../_lib/expired-search-url';
import { OutcomeBlock } from './outcome-block';

const MAIN = 'h-12 text-base font-bold';

export const ClosedKind = {
  NOT_FOUND: 'NOT_FOUND',
  EXPIRED: 'EXPIRED',
  UNAVAILABLE: 'UNAVAILABLE',
  CANCELLED: 'CANCELLED',
} as const;
export type ClosedKind = (typeof ClosedKind)[keyof typeof ClosedKind];

type ClosedViewProps = {
  kind: ClosedKind;
  booking?: Booking;
  error?: unknown;
  onRetry?: () => void;
};

const NOT_FOUND = 404;

export function ClosedView({ kind, booking, error, onRetry }: Readonly<ClosedViewProps>) {
  const t = useTranslations('booking');
  const common = useTranslations('common');
  if (kind === ClosedKind.NOT_FOUND) {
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

  if (kind === ClosedKind.CANCELLED) {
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
        description={t(booking?.payment === BookingPayment.PAID ? 'cancelledPaid' : 'noCharge')}
      >
        <Button className={MAIN} nativeButton={false} render={<Link href={ROUTES.flights} />}>
          {common('searchFlight')}
          <Search aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    );
  }

  return (
    <OutcomeBlock
      tone="amber"
      icon={TimerOff}
      title={t(kind === ClosedKind.UNAVAILABLE ? 'offerGone' : 'expired')}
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
