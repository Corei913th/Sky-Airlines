'use client';

import { useTranslations } from 'next-intl';
import { UserRound } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useAuthContext } from '@/providers/auth-provider';
import type { BookingFormValues } from '../_lib/booking-form';

export function UseMyInfoButton() {
  const { user } = useAuthContext();
  const { setValue } = useFormContext<BookingFormValues>();
  const t = useTranslations('travellers');
  if (!user?.firstName || !user.lastName) return null;
  const { firstName, lastName } = user;

  function fill() {
    const options = { shouldDirty: true, shouldValidate: true };
    setValue('passengers.0.firstName', firstName ?? '', options);
    setValue('passengers.0.lastName', lastName ?? '', options);
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-12 justify-self-start transition-colors"
      onClick={fill}
    >
      <UserRound aria-hidden />
      {t('useMine')}
    </Button>
  );
}
