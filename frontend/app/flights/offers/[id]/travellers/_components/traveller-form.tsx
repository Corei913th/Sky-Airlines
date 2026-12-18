'use client';

import { FormProvider, useForm } from 'react-hook-form';
import Link from 'next/link';
import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import { PendingButton } from '@/components/pending-button';
import { usePassengers } from '@/hooks/queries/passengers/use-passengers';
import { ROUTES } from '@/constants/routes';
import { DEFAULT_COUNTRY } from '../_lib/countries';
import { emptyTraveller, type BookingFormValues } from '../_lib/booking-form';
import { searchUrl } from '../_lib/search-url';
import { sortSlots } from '../_lib/slot-label';
import { useSubmitBooking } from '../_lib/use-submit-booking';
import { DocumentsRequired } from './documents-required';
import { OfferGone } from './offer-gone';
import { ContactFields } from './contact-fields';
import { PriceChangedNotice } from './price-changed-notice';
import { TravellerCard } from './traveller-card';
import { TripSummary } from './trip-summary';

type TravellerFormProps = Readonly<{ offer: FlightOfferDetail; email: string }>;

export function TravellerForm({ offer, email }: TravellerFormProps) {
  const slots = sortSlots(offer.passengers);
  const { data: profiles = [] } = usePassengers();
  const form = useForm<BookingFormValues>({
    defaultValues: {
      passengers: slots.map(emptyTraveller),
      email,
      countryIso: DEFAULT_COUNTRY.iso,
      phone: '',
    },
  });
  const { submit, accept, total, outcome, pending } = useSubmitBooking(
    offer,
    form,
    profiles.length,
  );
  const search = searchUrl(offer);

  if (outcome?.kind === 'documents') return <DocumentsRequired searchHref={search} />;
  if (outcome?.kind === 'gone') return <OfferGone searchHref={search} />;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <TripSummary offer={offer} total={total} />
      <FormProvider {...form}>
        <form
          noValidate
          onSubmit={(event) => void submit(event)}
          inert={pending}
          className="space-y-4 lg:col-start-1 lg:row-start-1"
        >
          <Link
            href={ROUTES.offer(offer.id)}
            className="inline-block rounded-md py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            ← Retour au vol
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Qui voyage ?</h1>
            <p className="text-sm text-muted-foreground">
              Saisissez les voyageurs exactement comme sur leur pièce d’identité.
            </p>
          </div>
          {slots.map((slot, index) => (
            <TravellerCard
              key={slot.id}
              index={index}
              slot={slot}
              profiles={profiles}
              flightDate={offer.slices.at(-1)?.departingAt.slice(0, 10) ?? ''}
            />
          ))}
          <ContactFields />
          {outcome?.kind === 'price' && (
            <PriceChangedNotice
              before={total}
              after={outcome.total}
              resultsHref={search}
              disabled={pending}
              onAccept={() => void accept(outcome.total)}
            />
          )}
          {outcome?.kind === 'mismatch' && (
            <FormAlert>
              Les voyageurs ne correspondent pas à cette offre : vérifiez les dates de naissance.
            </FormAlert>
          )}
          {outcome?.kind === 'failed' && (
            <FormAlert>
              La réservation n’a pas pu être créée. Vos informations sont conservées, réessayez.
            </FormAlert>
          )}
          <PendingButton pending={pending} pendingLabel="Réservation en cours…" className="h-12">
            Continuer vers le paiement
          </PendingButton>
        </form>
      </FormProvider>
    </div>
  );
}
