import { useTranslations } from 'next-intl';
import { CreditCard } from 'lucide-react';

export function CardNotice() {
  const t = useTranslations('pay');
  return (
    <p className="flex items-start gap-3 text-sm text-foreground">
      <CreditCard aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
      {t('cardNotice')}
    </p>
  );
}
