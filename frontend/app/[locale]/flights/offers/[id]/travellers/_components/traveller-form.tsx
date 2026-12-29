'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { ArrowRight } from 'lucide-react';
import { PendingButton } from '@/components/pending-button';
import { useOfferBaggage } from '@/hooks/queries/flights/use-offer-baggage';
import { usePassengers } from '@/hooks/queries/passengers/use-passengers';
import { hasBaggage } from '../_lib/baggage-choice';
import { clearDraft, readDraft } from '../_lib/booking-draft';
import { DEFAULT_COUNTRY } from '../_lib/countries';
import { emptyTraveller, type BookingFormValues } from '../_lib/booking-form';
import { flightDateOf } from '../_lib/flight-date';
import { searchUrl } from '../_lib/search-url';
import { sortSlots } from '../_lib/slot-label';
import { useDraftWriter } from '../_lib/use-draft-writer';
import { useSubmitBooking } from '../_lib/use-submit-booking';
import { DocumentsRequired } from './documents-required';
import { OfferGone } from './offer-gone';
import { ContactFields } from './contact-fields';
import { BookingAlerts } from './booking-alerts';
import { DraftNotice } from './draft-notice';
import { PassengerSection } from './passenger-section';
import { BaggageSection } from './baggage-section';
import { SeatSection } from './seat-section';
import { FormHeader } from './form-header';
import { TripSummary } from './trip-summary';
import { OutcomeKind } from '../_lib/booking-outcome';

type TravellerFormProps = Readonly<{ offer: FlightOfferDetail; email: string }>;

export function TravellerForm({ offer, email }: TravellerFormProps) {
  const t = useTranslations('travellers');
  const slots = sortSlots(offer.passengers);
  const { data: profiles = [] } = usePassengers();
  const [blank] = useState<BookingFormValues>(() => ({
    passengers: slots.map(emptyTraveller),
    email,
    countryIso: DEFAULT_COUNTRY.iso,
    phone: '',
    seats: [],
    baggage: [],
  }));
  const [draft] = useState(() => readDraft(offer.id, slots.length));
  const [kept, setKept] = useState(Boolean(draft));
  const form = useForm<BookingFormValues>({ defaultValues: { ...blank, ...draft } });
  useDraftWriter(offer.id, form.control, JSON.stringify(blank));
  const { submit, accept, total, outcome, pending } = useSubmitBooking(
    offer,
    form,
    profiles.length,
  );
  const search = searchUrl(offer);
  const { data: baggage } = useOfferBaggage(offer.id);

  function clear() {
    clearDraft(offer.id);
    form.reset(blank);
    setKept(false);
  }

  if (outcome?.kind === OutcomeKind.DOCUMENTS) return <DocumentsRequired searchHref={search} />;
  if (outcome?.kind === OutcomeKind.GONE) return <OfferGone searchHref={search} />;

  return (
    <div className="space-y-6">
      <FormHeader offerId={offer.id} />
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <TripSummary offer={offer} total={total} />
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
            <BaggageSection offer={offer} />
            <SeatSection offer={offer} step={hasBaggage(baggage) ? 4 : 3} />
            <BookingAlerts
              outcome={outcome}
              total={total}
              resultsHref={search}
              pending={pending}
              onAccept={(next) => void accept(next)}
            />
            <PendingButton
              pending={pending}
              pendingLabel={t('booking')}
              className="group h-12 text-base shadow-sm transition-all active:scale-[0.99] motion-reduce:transition-none"
            >
              {t('toPayment')}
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
