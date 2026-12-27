import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { calendarDay } from '@/lib/format';
import { DetailCard } from './detail-card';
import { Fact } from './fact';

export function TravellersCard({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations('bookings');
  const locale = useLocale();
  const { travellers, contact, customer } = booking;

  return (
    <DetailCard icon="teams" title={t('travellers')}>
      {travellers.map((traveller, i) => (
        <PersonAvatar
          key={i}
          name={`${traveller.firstName} ${traveller.lastName}`}
          detail={
            traveller.dateOfBirth
              ? `${t('born')} ${calendarDay(traveller.dateOfBirth, locale)}`
              : ''
          }
        />
      ))}
      <div className="space-y-2 border-t pt-4">
        <Fact label={t('contact')}>{contact.email}</Fact>
        <Fact label={t('phone')}>{contact.phone}</Fact>
        <Fact label={t('account')}>
          {[...new Set([customer.name, customer.email])].join(' · ')}
        </Fact>
      </div>
    </DetailCard>
  );
}
