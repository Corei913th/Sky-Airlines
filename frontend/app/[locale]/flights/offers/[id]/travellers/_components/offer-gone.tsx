import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { TimerOff } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';

export function OfferGone({ searchHref }: Readonly<{ searchHref: string }>) {
  const t = useTranslations('travellers');
  return (
    <EmptyState icon={TimerOff} title={t('fareGone')} description={t('fareGoneText')}>
      <Button className="h-12" nativeButton={false} render={<Link href={searchHref} />}>
        {t('searchAgain')}
      </Button>
    </EmptyState>
  );
}
