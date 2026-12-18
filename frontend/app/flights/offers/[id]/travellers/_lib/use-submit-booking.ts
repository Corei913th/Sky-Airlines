'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { UseFormReturn } from 'react-hook-form';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { useCreateBooking } from '@/hooks/queries/bookings/use-create-booking';
import { useCreatePassenger } from '@/hooks/queries/passengers/use-create-passenger';
import { useToast } from '@/hooks/use-toast';
import { ROUTES } from '@/constants/routes';
import { ageProblem } from './age-on';
import { toBookingDto, travellersToSave, type BookingFormValues } from './booking-form';
import { outcomeOf, type Outcome } from './booking-outcome';
import { sortSlots } from './slot-label';

// The API refuses a 21st saved traveller.
const MAX_SAVED_TRAVELLERS = 20;
// A booking created this long before we sent the request is one the traveller already held.
const CLOCK_SKEW_MS = 5000;

export function useSubmitBooking(
  offer: FlightOfferDetail,
  form: UseFormReturn<BookingFormValues>,
  savedCount: number,
) {
  const router = useRouter();
  const toast = useToast();
  const createBooking = useCreateBooking();
  const createPassenger = useCreatePassenger();
  const busy = useRef(false);
  const [total, setTotal] = useState(offer.total);
  const [outcome, setOutcome] = useState<Outcome>();
  const slots = sortSlots(offer.passengers);
  const flightDate = offer.slices.at(-1)?.departingAt.slice(0, 10) ?? '';

  function agesFit(values: BookingFormValues) {
    const wrong = slots.flatMap((slot, i) => {
      const { dateOfBirth, locked } = values.passengers[i];
      const message = dateOfBirth && !locked ? ageProblem(slot, dateOfBirth, flightDate) : null;
      return message ? [{ i, message }] : [];
    });
    wrong.forEach(({ i, message }, n) =>
      form.setError(`passengers.${i}.dateOfBirth`, { message }, { shouldFocus: n === 0 }),
    );
    if (wrong.length) toast.error('Certains champs sont à corriger');
    return wrong.length === 0;
  }

  async function send(values: BookingFormValues, expected: Money) {
    if (busy.current) return;
    busy.current = true;
    setOutcome(undefined);
    const startedAt = Date.now();
    try {
      const booking = await createBooking.mutateAsync(toBookingDto(values, offer.id, expected));
      if (Date.parse(booking.createdAt) < startedAt - CLOCK_SKEW_MS) {
        toast.info('Vous aviez déjà commencé cette réservation : la voici.');
      }
      const room = Math.max(0, MAX_SAVED_TRAVELLERS - savedCount);
      void Promise.allSettled(
        travellersToSave(values)
          .slice(0, room)
          .map((dto) => createPassenger.mutateAsync(dto)),
      );
      router.push(ROUTES.payment(booking.id));
    } catch (error) {
      setOutcome(outcomeOf(error, toast.error) ?? undefined);
      busy.current = false;
    }
  }

  const submit = form.handleSubmit(
    (values) => (agesFit(values) ? send(values, total) : undefined),
    () => {
      toast.error('Certains champs sont à corriger');
      requestAnimationFrame(() =>
        document.activeElement?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
      );
    },
  );

  function accept(newTotal: Money) {
    setTotal(newTotal);
    return form.handleSubmit((values) => send(values, newTotal))();
  }

  return {
    submit,
    accept,
    total,
    outcome,
    pending: createBooking.isPending || createBooking.isSuccess,
  };
}
