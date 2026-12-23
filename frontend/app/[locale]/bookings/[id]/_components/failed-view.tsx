import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { shortReference } from '../_lib/short-reference';
import { OutcomeBlock } from './outcome-block';

export function FailedView({ bookingId }: Readonly<{ bookingId: string }>) {
  const t = useTranslations('booking');
  const common = useTranslations('common');
  return (
    <div role="status">
      <OutcomeBlock
        tone="red"
        icon={TriangleAlert}
        title={t('ticketFailed')}
        description={t('keepReference', { reference: shortReference(bookingId) })}
      >
        <Button
          className="h-12 text-base font-bold"
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          {common('seeTrips')}
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    </div>
  );
}
