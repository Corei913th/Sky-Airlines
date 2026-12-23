'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { OfferPassengerSlot } from '@sky-airlines/contracts';
import { ageProblem } from './age-on';
import type { BookingFormValues } from './booking-form';
import { isComplete } from './passenger-status';

/** Which passenger row is open, which are complete, and how to move on to the next one. */
export function usePassengerFlow(slots: OfferPassengerSlot[], flightDate: string) {
  const t = useTranslations('travellers');
  const { control, trigger, setError, setFocus, formState } = useFormContext<BookingFormValues>();
  const passengers = useWatch({ control, name: 'passengers' });
  const done = slots.map((slot, i) => isComplete(passengers[i], slot, flightDate));
  const [open, setOpen] = useState<number | null>(() => {
    const first = done.indexOf(false);
    return first === -1 ? null : first;
  });
  const handled = useRef(0);
  const { errors, submitCount } = formState;

  useEffect(() => {
    if (handled.current === submitCount) return;
    handled.current = submitCount;
    const bad = slots.findIndex((_, i) => errors.passengers?.[i]);
    if (bad === -1) return;
    setOpen(bad);
    const field = Object.keys(errors.passengers?.[bad] ?? {})[0];
    requestAnimationFrame(() => setFocus(`passengers.${bad}.${field}` as 'passengers.0.title'));
  }, [submitCount, errors, slots, setFocus]);

  async function next(index: number) {
    const valid = await trigger(`passengers.${index}`);
    const { dateOfBirth, locked } = passengers[index];
    const problem =
      dateOfBirth && !locked ? ageProblem(slots[index], dateOfBirth, flightDate) : null;
    const message = problem && t(problem.key, 'values' in problem ? problem.values : undefined);
    if (message) setError(`passengers.${index}.dateOfBirth`, { message }, { shouldFocus: true });
    if (!valid || message) return;
    const target = done.findIndex((isDone, i) => i !== index && !isDone);
    setOpen(target === -1 ? null : target);
  }

  return {
    open,
    done,
    next,
    toggle: (index: number) => setOpen(open === index ? null : index),
    completed: done.filter(Boolean).length,
  };
}
