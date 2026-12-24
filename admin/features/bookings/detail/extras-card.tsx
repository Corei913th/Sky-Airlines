import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { money } from '@/lib/format';
import { DetailCard } from './detail-card';
import { Fact } from './fact';

export function ExtrasCard({ services }: Readonly<{ services: AdminBookingDetail['services'] }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <DetailCard icon="add" title={t('bookings.extras')}>
      {services.length === 0 && <p className="text-muted-foreground">{t('bookings.noExtra')}</p>}
      {services.map((service, i) => (
        <Fact
          key={i}
          label={[t(`service.${service.type}`), service.name, service.traveller]
            .filter(Boolean)
            .join(' · ')}
        >
          {money(service.price, locale)}
        </Fact>
      ))}
    </DetailCard>
  );
}
