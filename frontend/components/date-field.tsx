'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DateFieldProps {
  label: string;
  value?: string;
  onChange: (iso: string) => void;
  minDate?: string;
  className?: string;
}

export function DateField({
  label,
  value,
  onChange,
  minDate,
  className,
}: Readonly<DateFieldProps>) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cn(
              'flex-1 px-6 py-5 text-left transition-colors hover:bg-gray-50',
              className,
            )}
          />
        }
      >
        <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
        <span className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-gray-500" />
          <span className="text-lg font-medium text-gray-900">
            {value ? format(new Date(value), 'd MMM', { locale: fr }) : 'Date'}
          </span>
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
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
