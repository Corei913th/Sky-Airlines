'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { Booking, PayDto } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import { PendingButton } from '@/components/pending-button';
import { formatMoney } from '@/lib/format-money';
import { CancelBookingDialog } from './cancel-booking-dialog';
import { CardNotice } from './card-notice';
import { MobileMoneyForm } from './mobile-money-form';
import { OtherMethodNotice } from './other-method-notice';
import { PaymentMethodPicker } from './payment-method-picker';
import { PaymentWaiting } from './payment-waiting';
import { usePaymentFields } from './use-payment-fields';
import { useStartPayment, type PayOutcome } from './use-start-payment';

type PaymentFormProps = { booking: Booking; onExpired: () => void };

export function PaymentForm({ booking, onExpired }: Readonly<PaymentFormProps>) {
  const fields = usePaymentFields();
  const [alert, setAlert] = useState<string | null>(null);
  const [otherMethod, setOtherMethod] = useState(false);
  const [waiting, setWaiting] = useState<{ notice?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const lastDto = useRef<PayDto | null>(null);
  const { start, pending, redirecting } = useStartPayment(booking.id);

  const onOutcome = (outcome: PayOutcome) => {
    if (outcome.kind === 'waiting') {
      setAttempt((count) => count + 1);
      setWaiting({ notice: outcome.notice });
      return;
    }
    setWaiting(null);
    if (outcome.kind === 'expired') onExpired();
    else if (outcome.kind === 'other-method') setOtherMethod(true);
    else if (outcome.kind === 'phone-refused') fields.refusePhone();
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

  if (waiting) {
    return (
      <PaymentWaiting
        key={attempt}
        bookingId={booking.id}
        title="Validez le paiement sur votre téléphone"
        phone={fields.digits}
        notice={waiting.notice}
        onRetry={() => lastDto.current && start(lastDto.current, onOutcome)}
        retrying={pending}
      />
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <PaymentMethodPicker
        value={fields.method}
        onChange={fields.setMethod}
        content={{
          MOBILE_MONEY: (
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
          CARD: <CardNotice />,
        }}
      />
      {otherMethod && (
        <OtherMethodNotice
          bookingId={booking.id}
          underWay={fields.method === 'CARD' ? 'Mobile Money' : 'carte'}
        />
      )}
      {alert && <FormAlert>{alert}</FormAlert>}
      <PendingButton
        pending={pending}
        pendingLabel={redirecting ? 'Redirection vers NotchPay…' : 'Paiement en cours…'}
        className="min-h-11"
      >
        Payer {formatMoney(booking.total)}
      </PendingButton>
      <CancelBookingDialog bookingId={booking.id} />
    </form>
  );
}
