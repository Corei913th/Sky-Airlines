import { useTranslations } from 'next-intl';
import { Info } from 'lucide-react';
import type { Money } from '@sky-airlines/contracts';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatMoney } from '@/lib/format-money';

// A popover that also opens on hover: a plain tooltip would never show on a phone.
export function MobileMoneyLimitHint({ max }: Readonly<{ max: Money }>) {
  const t = useTranslations('pay');
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        aria-label={t('whyUnavailable')}
        className="mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-primary focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Info aria-hidden className="size-5" />
      </PopoverTrigger>
      <PopoverContent>{t('mobileMoneyLimit', { max: formatMoney(max) })}</PopoverContent>
    </Popover>
  );
}
