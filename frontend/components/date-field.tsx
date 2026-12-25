'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { format } from 'date-fns';
import { enGB, fr } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Locale } from '@sky-airlines/contracts';

interface DateFieldProps {
  label: string;
  value?: string;
  onChange: (iso: string) => void;
  minDate?: string;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DateField({
  label,
  value,
  onChange,
  minDate,
  className,
  open: controlledOpen,
  onOpenChange,
}: Readonly<DateFieldProps>) {
  const [ownOpen, setOwnOpen] = useState(false);
  const t = useTranslations('search');
  const dates = useLocale() === Locale.EN ? enGB : fr;
  const open = controlledOpen ?? ownOpen;
  const setOpen = onOpenChange ?? setOwnOpen;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cn(
              'flex-1 px-6 py-5 text-left cursor-pointer transition-colors hover:bg-slate-200',
              className,
            )}
          />
        }
      >
        <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
        <span className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-gray-500" />
          <span className={cn('text-lg', value ? 'font-medium text-gray-900' : 'text-gray-500')}>
            {value ? format(new Date(value), 'd MMM', { locale: dates }) : t('dateExample')}
          </span>
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          locale={dates}
          mode="single"
          selected={value ? new Date(value) : undefined}
          onSelect={(date) => {
            if (date) onChange(format(date, 'yyyy-MM-dd'));
            setOpen(false);
          }}
          disabled={{ before: minDate ? new Date(minDate) : new Date() }}
        />
      </PopoverContent>
    </Popover>
  );
}
