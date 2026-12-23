import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CHOSEN_SEAT, FREE_SEAT, TAKEN_SEAT } from './seat-button';

const BOX = 'flex size-5 items-center justify-center rounded';

export function SeatLegend() {
  const t = useTranslations('seats');
  return (
    <ul className="flex flex-wrap gap-4 text-sm text-muted-foreground">
      <li className="flex items-center gap-2">
        <span aria-hidden className={cn(BOX, FREE_SEAT)} />
        {t('free')}
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className={cn(BOX, CHOSEN_SEAT)} />
        {t('chosen')}
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className={cn(BOX, TAKEN_SEAT)}>
          <X className="size-3" />
        </span>
        {t('taken')}
      </li>
    </ul>
  );
}
