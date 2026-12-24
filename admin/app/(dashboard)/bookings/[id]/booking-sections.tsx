'use client';

import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dateTime, flightTime, money } from '@/lib/format';

function Section({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">{children}</CardContent>
    </Card>
  );
}

export function BookingSections({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations();
  const locale = useLocale();
  const amounts = [
    ['supplier', booking.supplierTotal],
    ['fee', booking.platformFee],
    ['total', booking.total],
  ] as const;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title={t('bookings.trip')}>
        {booking.slices.map((slice) => (
          <p key={slice.departingAt}>
            <strong>
              {slice.originName} → {slice.destinationName}
            </strong>
            <br />
            {flightTime(slice.departingAt, locale)} ·{' '}
            {slice.segments.map((segment) => segment.flightNumber).join(', ')}
          </p>
        ))}
      </Section>
      <Section title={t('bookings.travellers')}>
        {booking.travellers.map((traveller, i) => (
          <p key={i}>
            {traveller.firstName} {traveller.lastName} · {traveller.dateOfBirth}
          </p>
        ))}
        <p className="text-muted-foreground">
          {t('bookings.contact')} : {booking.customer.name} · {booking.customer.email}
        </p>
      </Section>
      <Section title={t('bookings.amounts')}>
        {amounts.map(([name, value]) => (
          <p key={name} className="flex justify-between gap-4">
            <span>{t(`bookings.${name}`)}</span>
            <span className="tabular-nums">{money(value, locale)}</span>
          </p>
        ))}
      </Section>
      <Section title={t('bookings.attempts')}>
        {booking.attempts.length === 0 && <p>{t('bookings.noAttempt')}</p>}
        {booking.attempts.map((attempt) => (
          <p key={attempt.reference} className="break-all">
            {dateTime(attempt.createdAt, locale)} · {attempt.method} · {attempt.status}
            <br />
            <span className="text-muted-foreground">{attempt.reference}</span>
          </p>
        ))}
      </Section>
      <Section title={t('bookings.notes')}>
        {booking.notes.length === 0 && <p>{t('bookings.noNote')}</p>}
        {booking.notes.map((note) => (
          <p key={note.case}>
            <strong>{t(`cases.${note.case}`)}</strong> : {note.note}
            <br />
            <span className="text-muted-foreground">
              {note.author} · {dateTime(note.createdAt, locale)}
            </span>
          </p>
        ))}
      </Section>
    </div>
  );
}
