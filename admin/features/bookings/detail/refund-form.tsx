'use client';

import { type FormEvent, useState } from 'react';
import { recordRefundSchema } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { LoadingButton } from '@/components/ui/loading-button';
import { useMoneyAction } from '@/hooks/queries/bookings/use-money-action';
import { adminApi } from '@/lib/admin-api';

// The spaces people type between thousands.
const SPACES = /\s/g;

type RefundFormProps = Readonly<{ bookingId: string; currency: string }>;

export function RefundForm({ bookingId, currency }: RefundFormProps) {
  const t = useTranslations('refunds');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const record = useMoneyAction(
    (dto: { amount: string; reference: string }) => adminApi.recordRefund(bookingId, dto),
    { done: 'refunds.done', refusals: { 409: 'refunds.duplicate', 422: 'refunds.tooMuch' } },
  );
  const parsed = recordRefundSchema.safeParse({ amount: amount.replace(SPACES, ''), reference });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!parsed.success) return;
    record.mutate(parsed.data, {
      onSuccess: () => {
        setAmount('');
        setReference('');
      },
    });
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <p className="text-muted-foreground">{t('how')}</p>
      <Input
        inputMode="numeric"
        aria-label={t('amount', { currency })}
        placeholder={t('amount', { currency })}
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
      />
      <Input
        aria-label={t('reference')}
        placeholder={t('reference')}
        value={reference}
        onChange={(event) => setReference(event.target.value)}
      />
      <LoadingButton type="submit" loading={record.isPending} disabled={!parsed.success}>
        {t('record')}
      </LoadingButton>
    </form>
  );
}
