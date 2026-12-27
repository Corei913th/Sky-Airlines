'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useRef, useState, type FormEvent } from 'react';
import { BookingPayment, PaymentMethod, type Booking, type PayDto } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import { CancelBookingDialog } from './cancel-booking-dialog';
import { CardForm } from './card-form';
import { CardNotice } from './card-notice';
import { MobileMoneyForm } from './mobile-money-form';
import { OtherMethodNotice } from './other-method-notice';
import { PayButton } from './pay-button';
import { PaymentMethodPicker } from './payment-method-picker';
import { PaymentWaiting } from './payment-waiting';
import { TermsCheckbox } from './terms-checkbox';
import { usePaymentFields } from './use-payment-fields';
import { useStartPayment } from './use-start-payment';
import { PayOutcomeKind, type PayOutcome } from './pay-outcome';

type PaymentFormProps = { booking: Booking; onExpired: () => void };

export function PaymentForm({ booking, onExpired }: Readonly<PaymentFormProps>) {
  const fields = usePaymentFields(booking.mobileMoneyMax !== null);
  const t = useTranslations('pay');
  const [alert, setAlert] = useState<string | null>(null);
  const [otherMethod, setOtherMethod] = useState(false);
  const [waiting, setWaiting] = useState<{ notice?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [cardForm, setCardForm] = useState<string | null>(null);
  const lastDto = useRef<PayDto | null>(null);
  const { start, pending, redirecting } = useStartPayment(booking.id);

  const onOutcome = (outcome: PayOutcome) => {
    if (outcome.kind === PayOutcomeKind.WAITING) {
      setAttempt((count) => count + 1);
      setWaiting({ notice: outcome.notice });
      return;
    }
    setWaiting(null);
    if (outcome.kind === PayOutcomeKind.CARD_FORM) setCardForm(outcome.src);
    else if (outcome.kind === PayOutcomeKind.EXPIRED) onExpired();
    else if (outcome.kind === PayOutcomeKind.OTHER_METHOD) setOtherMethod(true);
    else if (outcome.kind === PayOutcomeKind.PHONE_REFUSED) fields.refusePhone();
    else setAlert(outcome.message);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const payload = fields.validate();
    if (!payload) return;
    lastDto.current = payload;
    setAlert(null);
    setOtherMethod(false);
    start(payload, onOutcome);
  };

  const closeCardForm = useCallback(() => {
    setCardForm(null);
    setAlert(t('cardFormClosed'));
  }, [t]);

  if (cardForm) {
    return (
      <CardForm
        booking={booking}
        src={cardForm}
        onClosed={closeCardForm}
        onLeft={() => setCardForm(null)}
      />
    );
  }

  if (waiting) {
    return (
      <PaymentWaiting
        key={attempt}
        bookingId={booking.id}
        title={t('confirmPhone')}
        phone={fields.digits}
        notice={waiting.notice}
        onRetry={() => lastDto.current && start(lastDto.current, onOutcome)}
        retrying={pending}
      />
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 pb-28 lg:pb-0">
      <PaymentMethodPicker
        value={fields.method}
        mobileMoneyMax={booking.mobileMoneyMax}
        onChange={fields.setMethod}
        content={{
          [PaymentMethod.MOBILE_MONEY]: (
            <MobileMoneyForm
              operator={fields.operator}
              onOperator={fields.chooseOperator}
              phone={fields.phone}
              onPhone={fields.typePhone}
              operatorError={fields.operatorError}
              phoneError={fields.phoneError}
              operatorRef={fields.operatorRef}
              phoneRef={fields.phoneRef}
            />
          ),
          [PaymentMethod.CARD]: <CardNotice />,
        }}
      />
      <TermsCheckbox
        checked={fields.accepted}
        onChange={fields.accept}
        error={fields.termsError}
        inputRef={fields.termsRef}
      />
      {otherMethod && (
        <OtherMethodNotice
          bookingId={booking.id}
          underWay={
            fields.method === PaymentMethod.CARD ? PaymentMethod.MOBILE_MONEY : PaymentMethod.CARD
          }
        />
      )}
      {alert && <FormAlert>{alert}</FormAlert>}
      {booking.payment !== BookingPayment.UNDER_WAY && (
        <CancelBookingDialog bookingId={booking.id} />
      )}
      <PayButton total={booking.total} pending={pending} redirecting={redirecting} />
    </form>
  );
}
