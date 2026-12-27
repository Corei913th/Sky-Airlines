'use client';

import { useEffect, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import {
  PAYMENT_ERROR,
  PayAction,
  PaymentMethod,
  type Money,
  type PayDto,
} from '@sky-airlines/contracts';
import { ROUTES } from '@/constants/routes';
import { usePay } from '@/hooks/queries/payments/use-pay';
import { useToast } from '@/hooks/use-toast';
import { errorData, getFriendlyErrorMessage, type ApiError } from '@/lib/api-error';
import { formatMoney } from '@/lib/format-money';
import { translate } from '@/lib/i18n/translate';
import { isCardFormUrl, isPaymentPageUrl } from '../_lib/redirect-guard';
import { PayOutcomeKind, type PayOutcome } from './pay-outcome';

const TOO_MANY_REQUESTS = 429;

const amountTooHigh = (max?: Money) =>
  translate('AMOUNT_TOO_HIGH', {
    max: max ? formatMoney(max) : translate('payment.lowerAmount'),
  });

const refusedField = (error: ApiError, field: string) =>
  errorData<{ fields?: string[] }>(error)?.fields?.includes(field) === true;

// With Mobile Money the number and the operator are what the provider can refuse.
const refusedMobileMoney = (error: ApiError, dto: PayDto) =>
  error.code === PAYMENT_ERROR.PROVIDER_REFUSED &&
  dto.method === PaymentMethod.MOBILE_MONEY &&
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
      } else if (error.code === PAYMENT_ERROR.OFFER_EXPIRING)
        onOutcome({ kind: PayOutcomeKind.EXPIRED });
      else if (error.code === PAYMENT_ERROR.AMOUNT_TOO_HIGH) {
        onOutcome({
          kind: PayOutcomeKind.ERROR,
          message: amountTooHigh(errorData<{ max?: Money }>(error)?.max),
        });
      } else if (error.code === PAYMENT_ERROR.OTHER_METHOD_UNDER_WAY)
        onOutcome({ kind: PayOutcomeKind.OTHER_METHOD });
      else if (error.code === PAYMENT_ERROR.PHONE_REFUSED || refusedMobileMoney(error, dto)) {
        onOutcome({ kind: PayOutcomeKind.PHONE_REFUSED });
      } else if (error.code === PAYMENT_ERROR.PROVIDER_REFUSED) {
        const key = refusedField(error, 'amount') ? 'amountRefused' : 'cardRefused';
        onOutcome({ kind: PayOutcomeKind.ERROR, message: translate(`payment.${key}`) });
      } else if (error.code === PAYMENT_ERROR.PAYMENT_STARTING) {
        toast.info(translate('PAYMENT_STARTING'));
      } else if (error.status === TOO_MANY_REQUESTS) {
        toast.error(translate('TOO_MANY_REQUESTS'));
      } else if (unreachable && dto.method === PaymentMethod.MOBILE_MONEY) {
        onOutcome({ kind: PayOutcomeKind.WAITING, notice: translate('payment.unsureSent') });
      } else {
        const message = unreachable
          ? translate('failed.payment')
          : getFriendlyErrorMessage(raw, 'failed.payment');
        onOutcome({ kind: PayOutcomeKind.ERROR, message });
      }
    };

    mutate(
      { bookingId, dto },
      {
        onError,
        onSuccess: ({ action, authorizationUrl }) => {
          if (action === PayAction.CONFIRM_ON_PHONE)
            return onOutcome({ kind: PayOutcomeKind.WAITING });
          if (!isPaymentPageUrl(authorizationUrl)) {
            return onOutcome({ kind: PayOutcomeKind.ERROR, message: translate('failed.payment') });
          }
          if (isCardFormUrl(authorizationUrl)) {
            return onOutcome({ kind: PayOutcomeKind.CARD_FORM, src: authorizationUrl });
          }
          setRedirecting(true);
          window.location.assign(authorizationUrl);
        },
      },
    );
  }

  return { start, pending: isPending || redirecting, redirecting };
}
