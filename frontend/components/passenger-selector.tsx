'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CheckCircle2, Minus, Plus, X } from 'lucide-react';
import type { CabinClass } from '@sky-airlines/contracts';
import { CABIN_CLASSES, MAX_TRAVELLERS } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface PassengerSelection {
  adults: number;
  childAges: number[];
  cabinClass: CabinClass;
}

export function PassengerSelector({
  value,
  onChange,
  side = 'top',
  className,
}: Readonly<{
  value: PassengerSelection;
  onChange: (next: PassengerSelection) => void;
  side?: 'top' | 'bottom';
  className?: string;
}>) {
  const [open, setOpen] = useState(false);
  const t = useTranslations('passengers');
  const common = useTranslations('common');
  const cabin = useTranslations('cabin');

  const total = value.adults + value.childAges.length;
  const full = total >= MAX_TRAVELLERS;

  const setAdults = (adults: number) =>
    onChange({ ...value, adults: Math.min(9, Math.max(1, adults)) });

  const addChild = () => {
    if (!full) onChange({ ...value, childAges: [...value.childAges, 0] });
  };

  const setChildAge = (index: number, age: number) => {
    const childAges = [...value.childAges];
    childAges[index] = Math.min(17, Math.max(0, age));
    onChange({ ...value, childAges });
  };

  const removeChild = (index: number) =>
    onChange({ ...value, childAges: value.childAges.filter((_, i) => i !== index) });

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
        <span className="mb-1 block text-xs font-semibold text-gray-600">{t('title')}</span>
        <span className="text-lg font-medium text-gray-900">
          {common('travellers', { count: total })}, {cabin(value.cabinClass)}
        </span>
      </PopoverTrigger>
      <PopoverContent
        className="max-h-(--available-height) w-[min(24rem,calc(100vw-2rem))] overflow-y-auto p-5"
        side={side}
        align="end"
        collisionAvoidance={{ side: 'none' }}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="mb-3 block text-sm font-semibold text-foreground">{t('heading')}</span>

            <div className="flex items-center justify-between">
              <span className="text-foreground">{t('adults')}</span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="size-11 rounded-full"
                  onClick={() => setAdults(value.adults - 1)}
                  disabled={value.adults <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-6 text-center font-semibold">{value.adults}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="size-11 rounded-full"
                  onClick={() => setAdults(value.adults + 1)}
                  disabled={full}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-foreground">{t('children')}</span>
              <Button type="button" size="sm" variant="ghost" onClick={addChild} disabled={full}>
                {t('add')}
              </Button>
            </div>
            {value.childAges.map((age, index) => (
              <div key={index} className="flex items-center gap-2 pl-2">
                <input
                  type="number"
                  min={0}
                  max={17}
                  value={age}
                  onChange={(e) => setChildAge(index, Number(e.target.value))}
                  className="h-12 w-20 rounded-lg border border-input bg-transparent px-3 text-base text-foreground"
                />
                <span className="text-sm text-muted-foreground">{t('years')}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="size-11"
                  onClick={() => removeChild(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {full && (
            <p className="text-sm text-muted-foreground">{t('max', { count: MAX_TRAVELLERS })}</p>
          )}

          <div className="border-t pt-4">
            <span className="mb-3 block text-sm font-semibold text-foreground">{t('cabin')}</span>
            <div className="space-y-2">
              {CABIN_CLASSES.map((cabinClass) => (
                <button
                  key={cabinClass}
                  type="button"
                  onClick={() => onChange({ ...value, cabinClass })}
                  className={cn(
                    'w-full rounded-lg border-2 px-4 py-3 text-left transition-all',
                    value.cabinClass === cabinClass
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border bg-background text-foreground hover:bg-muted',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{cabin(cabinClass)}</span>
                    {value.cabinClass === cabinClass && (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
