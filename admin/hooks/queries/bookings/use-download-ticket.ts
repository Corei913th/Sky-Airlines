'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { adminApi } from '@/lib/admin-api';

async function download(id: string) {
  const url = URL.createObjectURL(await adminApi.ticket(id));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'ticket.pdf' });
  link.click();
  URL.revokeObjectURL(url);
}

export function useDownloadTicket() {
  const t = useTranslations('common');

  return useMutation({
    mutationFn: download,
    onError: () => toast.error(t('actionFailed')),
  });
}
