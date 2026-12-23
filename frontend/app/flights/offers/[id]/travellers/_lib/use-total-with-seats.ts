'use client';

import { useWatch, type Control } from 'react-hook-form';
import type { Money } from '@sky-airlines/contracts';
import { useSeatMaps } from '@/hooks/queries/flights/use-seat-maps';
import { addMoney } from '@/lib/add-money';
import type { BookingFormValues } from './booking-form';
import { chosenOptions } from './seat-choice';

export function useTotalWithSeats(
  offerId: string,
  control: Control<BookingFormValues>,
  flightTotal: Money,
) {
  const { data: maps = [] } = useSeatMaps(offerId);
  const seats = useWatch({ control, name: 'seats' }) ?? [];
  return addMoney(
    flightTotal,
    chosenOptions(maps, seats).map((option) => option.total),
  );
}
