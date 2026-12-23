'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { ROUTES } from '@/constants/routes';
import { useAuthContext } from '@/providers/auth-provider';
import { PaymentWaiting } from './payment-waiting';

export function PaymentReturn({ bookingId }: Readonly<{ bookingId: string }>) {
  const router = useRouter();
  const t = useTranslations('pay');
  const { isConnected, isLoadingProfile } = useAuthContext();

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) {
      const next = encodeURIComponent(ROUTES.paymentReturn(bookingId));
      router.replace(`${ROUTES.login}?next=${next}`);
    }
  }, [isLoadingProfile, isConnected, bookingId, router]);

  if (!isConnected) return null;

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <PaymentWaiting bookingId={bookingId} title={t('checking')} />
    </div>
  );
}
