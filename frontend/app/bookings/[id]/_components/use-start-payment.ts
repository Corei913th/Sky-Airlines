'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PAYMENT_ERROR, type Money, type PayDto } from '@sky-airlines/contracts';
import { ROUTES } from '@/constants/routes';
import { usePay } from '@/hooks/queries/payments/use-pay';
import { useToast } from '@/hooks/use-toast';
import { errorData, getFriendlyErrorMessage, type ApiError } from '@/lib/api-error';
import { formatMoney } from '@/lib/format-money';
import { isNotchPayUrl } from '../_lib/redirect-guard';

export type PayOutcome =
  | { kind: 'waiting'; notice?: string }
  | { kind: 'phone-refused' }
  | { kind: 'other-method' }
  | { kind: 'expired' }
  | { kind: 'error'; message: string };

const START_FAILED = 'Le paiement n’a pas pu démarrer. Réessayez dans quelques minutes.';
const UNSURE_SENT =
  'Nous n’avons pas pu confirmer l’envoi de la demande. Si vous recevez une demande sur votre téléphone, validez-la : cette page se met à jour toute seule.';
const CARD_REFUSED =
  'Le paiement par carte n’a pas pu démarrer. Réessayez, ou payez par Mobile Money.';
const TOO_MANY_REQUESTS = 429;

const amountTooHigh = (max?: Money) =>
  `Mobile Money est limité à ${max ? formatMoney(max) : 'un montant plus bas'} par paiement. Réglez ce montant par carte bancaire.`;
const AMOUNT_REFUSED =
  'Ce montant n’est pas accepté pour ce moyen de paiement. Essayez un autre moyen.';

const refusedField = (error: ApiError, field: string) =>
  errorData<{ fields?: string[] }>(error)?.fields?.includes(field) === true;

// With Mobile Money the number and the operator are what the provider can refuse.
const refusedMobileMoney = (error: ApiError, dto: PayDto) =>
  error.code === PAYMENT_ERROR.PROVIDER_REFUSED &&
  dto.method === 'MOBILE_MONEY' &&
  !refusedField(error, 'amount');
const SERVER_ERROR = 500;

export function useStartPayment(bookingId: string) {
  const router = useRouter();
  const toast = useToast();
  const { mutate, isPending } = usePay();
  const [redirecting, setRedirecting] = useState(false);

  // Coming back from NotchPay with the browser's back button restores this page as it was.
  useEffect(() => {
    const reset = () => setRedirecting(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start(dto: PayDto, onOutcome: (outcome: PayOutcome) => void) {
    const onError = (raw: unknown) => {
      const error = raw as ApiError;
      const unreachable = !error.status || error.status >= SERVER_ERROR;
      if (error.code === PAYMENT_ERROR.ALREADY_PAID || error.code === PAYMENT_ERROR.NOT_PENDING) {
        router.replace(ROUTES.booking(bookingId));
      } else if (error.code === PAYMENT_ERROR.OFFER_EXPIRING) onOutcome({ kind: 'expired' });
      else if (error.code === PAYMENT_ERROR.AMOUNT_TOO_HIGH) {
        onOutcome({
          kind: 'error',
          message: amountTooHigh(errorData<{ max?: Money }>(error)?.max),
        });
      } else if (error.code === PAYMENT_ERROR.OTHER_METHOD_UNDER_WAY)
        onOutcome({ kind: 'other-method' });
      else if (error.code === PAYMENT_ERROR.PHONE_REFUSED || refusedMobileMoney(error, dto)) {
        onOutcome({ kind: 'phone-refused' });
      } else if (error.code === PAYMENT_ERROR.PROVIDER_REFUSED) {
        const message = refusedField(error, 'amount') ? AMOUNT_REFUSED : CARD_REFUSED;
        onOutcome({ kind: 'error', message });
      } else if (error.code === PAYMENT_ERROR.PAYMENT_STARTING) {
        toast.info('Votre paiement se prépare. Réessayez dans un instant.');
      } else if (error.status === TOO_MANY_REQUESTS) {
        toast.error('Trop de tentatives. Réessayez dans une minute.');
      } else if (unreachable && dto.method === 'MOBILE_MONEY') {
        onOutcome({ kind: 'waiting', notice: UNSURE_SENT });
      } else {
        const message = unreachable ? START_FAILED : getFriendlyErrorMessage(raw, START_FAILED);
        onOutcome({ kind: 'error', message });
      }
    };

    mutate(
      { bookingId, dto },
      {
        onError,
        onSuccess: ({ action, authorizationUrl }) => {
          if (action === 'CONFIRM_ON_PHONE') return onOutcome({ kind: 'waiting' });
          if (!isNotchPayUrl(authorizationUrl)) {
            return onOutcome({ kind: 'error', message: START_FAILED });
          }
          setRedirecting(true);
          window.location.assign(authorizationUrl);
        },
      },
    );
  }

  return { start, pending: isPending || redirecting, redirecting };
}
