'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Download } from 'lucide-react';
import { toast } from 'sonner';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import { Failed, Loading } from '@/components/states';
import { Button } from '@/components/ui/button';
import { adminApi } from '@/lib/admin-api';
import { BookingSections } from './booking-sections';

async function download(id: string) {
  const url = URL.createObjectURL(await adminApi.ticket(id));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'ticket.pdf' });
  link.click();
  URL.revokeObjectURL(url);
}

export default function BookingPage() {
  const t = useTranslations();
  const { id } = useParams<{ id: string }>();
  const { data, isError, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => adminApi.booking(id),
  });
  const ticket = useMutation({
    mutationFn: download,
    onError: () => toast.error(t('common.actionFailed')),
  });

  return (
    <>
      <Link href="/bookings" className="inline-flex items-center gap-2 text-sm underline">
        <ArrowLeft className="size-4" />
        {t('bookings.back')}
      </Link>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <Loading />}
      {data && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl font-bold">
              {data.reference ?? data.id.slice(0, 8).toUpperCase()}
            </h1>
            <StatusBadge status={data.status} />
            <PaymentBadge payment={data.payment} />
            {data.status === 'CONFIRMED' && (
              <Button
                className="ml-auto"
                disabled={ticket.isPending}
                onClick={() => ticket.mutate(data.id)}
              >
                <Download />
                {t('bookings.ticket')}
              </Button>
            )}
          </div>
          <BookingSections booking={data} />
        </>
      )}
    </>
  );
}
