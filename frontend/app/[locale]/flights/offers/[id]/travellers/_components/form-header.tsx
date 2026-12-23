import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/constants/routes';
import { PageHeader } from '@/components/page-header';
import { StepIndicator } from '@/components/step-indicator';

export function FormHeader({ offerId }: Readonly<{ offerId: string }>) {
  const t = useTranslations('travellers');
  return (
    <div className="space-y-3">
      <Link
        href={ROUTES.offer(offerId)}
        className="inline-block rounded-md py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        ← {t('back')}
      </Link>
      <StepIndicator current={0} />
      <PageHeader title={t('title')} description={t('text')} />
    </div>
  );
}
