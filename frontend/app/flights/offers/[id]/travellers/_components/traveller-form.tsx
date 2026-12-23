'use client';

import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { ArrowRight } from 'lucide-react';
import { PendingButton } from '@/components/pending-button';
import { usePassengers } from '@/hooks/queries/passengers/use-passengers';
import { clearDraft, readDraft } from '../_lib/booking-draft';
import { DEFAULT_COUNTRY } from '../_lib/countries';
import { emptyTraveller, type BookingFormValues } from '../_lib/booking-form';
import { flightDateOf } from '../_lib/flight-date';
import { searchUrl } from '../_lib/search-url';
import { sortSlots } from '../_lib/slot-label';
import { useDraftWriter } from '../_lib/use-draft-writer';
import { useSubmitBooking } from '../_lib/use-submit-booking';
import { useTotalWithSeats } from '../_lib/use-total-with-seats';
import { DocumentsRequired } from './documents-required';
import { OfferGone } from './offer-gone';
import { ContactFields } from './contact-fields';
import { BookingAlerts } from './booking-alerts';
import { DraftNotice } from './draft-notice';
import { PassengerSection } from './passenger-section';
import { SeatSection } from './seat-section';
import { FormHeader } from './form-header';
import { TripSummary } from './trip-summary';

type TravellerFormProps = Readonly<{ offer: FlightOfferDetail; email: string }>;

export function TravellerForm({ offer, email }: TravellerFormProps) {
  const slots = sortSlots(offer.passengers);
  const { data: profiles = [] } = usePassengers();
  const [blank] = useState<BookingFormValues>(() => ({
    passengers: slots.map(emptyTraveller),
    email,
    countryIso: DEFAULT_COUNTRY.iso,
    phone: '',
    seats: [],
  }));
  const [draft] = useState(() => readDraft(offer.id, slots.length));
  const [kept, setKept] = useState(Boolean(draft));
  const form = useForm<BookingFormValues>({ defaultValues: draft ?? blank });
  useDraftWriter(offer.id, form.control, JSON.stringify(blank));
  const { submit, accept, total, outcome, pending } = useSubmitBooking(
    offer,
    form,
    profiles.length,
  );
  const shownTotal = useTotalWithSeats(offer.id, form.control, total);
  const search = searchUrl(offer);

  function clear() {
    clearDraft(offer.id);
    form.reset(blank);
    setKept(false);
  }

  if (outcome?.kind === 'documents') return <DocumentsRequired searchHref={search} />;
  if (outcome?.kind === 'gone') return <OfferGone searchHref={search} />;

  return (
    <div className="space-y-6">
      <FormHeader offerId={offer.id} />
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <TripSummary offer={offer} total={shownTotal} />
        <FormProvider {...form}>
          <form
            noValidate
            onSubmit={(event) => void submit(event)}
            inert={pending}
            className="min-w-0 space-y-5 lg:col-start-1 lg:row-start-1"
          >
            {kept && <DraftNotice onClear={clear} />}
            <PassengerSection slots={slots} profiles={profiles} flightDate={flightDateOf(offer)} />
            <ContactFields />
            <SeatSection offer={offer} />
            <BookingAlerts
              outcome={outcome}
              total={total}
              resultsHref={search}
              pending={pending}
              onAccept={(next) => void accept(next)}
            />
            <PendingButton
              pending={pending}
              pendingLabel="Réservation en cours…"
              className="group h-12 text-base shadow-sm transition-all active:scale-[0.99] motion-reduce:transition-none"
            >
              Continuer vers le paiement
              <ArrowRight
                aria-hidden
                className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </PendingButton>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
