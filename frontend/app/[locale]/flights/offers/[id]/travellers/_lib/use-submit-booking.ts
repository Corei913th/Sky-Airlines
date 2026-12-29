'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import type { UseFormReturn } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { useCreateBooking } from '@/hooks/queries/bookings/use-create-booking';
import { useCreatePassenger } from '@/hooks/queries/passengers/use-create-passenger';
import { useToast } from '@/hooks/use-toast';
import { ROUTES } from '@/constants/routes';
import { OFFERS } from '@/constants/queries';
import { ageProblem } from './age-on';
import { addMoney } from '@/lib/add-money';
import { clearDraft } from './booking-draft';
import { flightDateOf } from './flight-date';
import { toBookingDto, travellersToSave, type BookingFormValues } from './booking-form';
import { OutcomeKind, outcomeOf, type Outcome } from './booking-outcome';
import { useChosenBaggage } from './use-chosen-baggage';
import { useChosenSeats } from './use-chosen-seats';
import { sortSlots } from './slot-label';

// The API refuses a 21st saved traveller.
const MAX_SAVED_TRAVELLERS = 20;
// Client and server clocks differ: only a booking this much older than now was held before.
const ALREADY_HELD_AFTER_MS = 60_000;

export function useSubmitBooking(
  offer: FlightOfferDetail,
  form: UseFormReturn<BookingFormValues>,
  savedCount: number,
) {
  const router = useRouter();
  const t = useTranslations('travellers');
  const toast = useToast();
  const createBooking = useCreateBooking();
  const createPassenger = useCreatePassenger();
  const busy = useRef(false);
  const seats = useChosenSeats(offer, form);
  const bags = useChosenBaggage(offer, form);
  const total = addMoney(offer.total, [...seats.prices, ...bags.prices]);
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<Outcome>();
  const slots = sortSlots(offer.passengers);
  const flightDate = flightDateOf(offer);

  function agesFit(values: BookingFormValues) {
    const wrong = slots.flatMap((slot, i) => {
      const { dateOfBirth, locked } = values.passengers[i];
      const problem = dateOfBirth && !locked ? ageProblem(slot, dateOfBirth, flightDate) : null;
      const message = problem && t(problem.key, 'values' in problem ? problem.values : undefined);
      return message ? [{ i, message }] : [];
    });
    wrong.forEach(({ i, message }, n) =>
      form.setError(`passengers.${i}.dateOfBirth`, { message }, { shouldFocus: n === 0 }),
    );
    if (wrong.length) {
      toast.error(t('fix'));
      scrollToFocus();
    }
    return wrong.length === 0;
  }

  async function send(values: BookingFormValues, expected: Money) {
    if (busy.current) return;
    if (bags.unpriced) {
      bags.reset();
      setOutcome({ kind: OutcomeKind.BAGGAGE });
      return;
    }
    busy.current = true;
    setOutcome(undefined);
    try {
      const booking = await createBooking.mutateAsync({
        ...toBookingDto(values, offer.id, expected),
        seats: seats.seats,
        baggage: bags.baggage,
      });
      if (Date.now() - Date.parse(booking.createdAt) > ALREADY_HELD_AFTER_MS) {
        toast.info(t('alreadyStarted'));
      }
      const room = Math.max(0, MAX_SAVED_TRAVELLERS - savedCount);
      void Promise.allSettled(
        travellersToSave(values)
          .slice(0, room)
          .map((dto) => createPassenger.mutateAsync(dto)),
      );
      clearDraft(offer.id);
      router.push(ROUTES.payment(booking.id));
    } catch (error) {
      const next = outcomeOf(error, toast.error) ?? undefined;
      if (next?.kind === OutcomeKind.SEAT) seats.reset();
      if (next?.kind === OutcomeKind.BAGGAGE) bags.reset();
      setOutcome(next);
      busy.current = false;
    }
  }

  const submit = form.handleSubmit(
    (values) => (agesFit(values) ? send(values, total) : undefined),
    () => {
      toast.error(t('fix'));
      scrollToFocus();
    },
  );

  function accept(newTotal: Money) {
    // Reads the offer its seats and its bags again, so the summary shows the new price too.
    void queryClient.invalidateQueries({ queryKey: OFFERS.detail(offer.id) });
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

const scrollToFocus = () =>
  requestAnimationFrame(() =>
    document.activeElement?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
  );
