'use client';

import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

// A popover rather than a tooltip: it also opens with a tap on a phone.
export function MobileMoneyHint() {
  const t = useTranslations('results');

  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        aria-label={t('mobileMoneyHelp')}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <Info aria-hidden className="size-5" />
      </PopoverTrigger>
      <PopoverContent side="top" align="center" className="w-52 text-xs">
        {t('mobileMoneyHint')}
      </PopoverContent>
    </Popover>
  );
}
