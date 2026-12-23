import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight, Clock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { OutcomeBlock } from './outcome-block';

const MAIN = 'h-12 text-base font-bold';
const SECOND = 'h-12 text-base';

type WaitingTimeoutProps = {
  bookingId: string;
  onVerify: () => void;
  verifying: boolean;
  onRetry?: () => void;
  retrying: boolean;
};

export function WaitingTimeout({
  bookingId,
  onVerify,
  verifying,
  onRetry,
  retrying,
}: Readonly<WaitingTimeoutProps>) {
  const t = useTranslations('pay');
  const common = useTranslations('common');
  if (!onRetry) {
    return (
      <OutcomeBlock
        icon={Clock}
        tone="amber"
        title={t('processing')}
        description={t('processingText')}
      >
        <Button
          className={MAIN}
          nativeButton={false}
          render={<Link href={ROUTES.booking(bookingId)} />}
        >
          {common('seeBooking')}
          <ArrowRight aria-hidden className="size-5" />
        </Button>
        <Button
          variant="outline"
          className={SECOND}
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          {common('myTrips')}
        </Button>
      </OutcomeBlock>
    );
  }

  return (
    <div role="status">
      <OutcomeBlock heading="h2" icon={Clock} tone="amber" title={t('noAnswer')}>
        <Button className={MAIN} onClick={onRetry} disabled={retrying}>
          {t('retry')}
          <RefreshCw aria-hidden className="size-5" />
        </Button>
        <Button variant="outline" className={SECOND} onClick={onVerify} disabled={verifying}>
          {t('verifyNow')}
        </Button>
        <Button
          variant="ghost"
          className={SECOND}
          nativeButton={false}
          render={<Link href={ROUTES.booking(bookingId)} />}
        >
          {common('seeBooking')}
        </Button>
      </OutcomeBlock>
    </div>
  );
}
