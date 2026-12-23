import { useTranslations } from 'next-intl';
import { addDays, format, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDay } from '../_lib/offer-facts';

export function DateStepper({
  icon: Icon,
  label,
  date,
  min,
  onChange,
}: Readonly<{
  icon: LucideIcon;
  label: string;
  date: string;
  min: string;
  onChange: (date: string) => void;
}>) {
  const t = useTranslations('search');
  const shift = (days: number) => onChange(format(addDays(parseISO(date), days), 'yyyy-MM-dd'));

  return (
    <div className="flex items-center gap-1 text-base font-medium sm:text-sm">
      <Button
        variant="ghost"
        className="size-11 sm:size-8"
        aria-label={t('previousDay', { label })}
        disabled={date <= min}
        onClick={() => shift(-1)}
      >
        <ChevronLeft />
      </Button>
      <span className="flex items-center gap-1 whitespace-nowrap">
        <Icon aria-label={label} className="size-4 text-primary" />
        {formatDay(date)}
      </span>
      <Button
        variant="ghost"
        className="size-11 sm:size-8"
        aria-label={t('nextDay', { label })}
        onClick={() => shift(1)}
      >
        <ChevronRight />
      </Button>
    </div>
  );
}
