import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { IdCard } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';

export function DocumentsRequired({ searchHref }: Readonly<{ searchHref: string }>) {
  const t = useTranslations('travellers');
  return (
    <EmptyState icon={IdCard} title={t('documents')} description={t('documentsText')}>
      <Button className="h-12" nativeButton={false} render={<Link href={searchHref} />}>
        {t('others')}
      </Button>
    </EmptyState>
  );
}
