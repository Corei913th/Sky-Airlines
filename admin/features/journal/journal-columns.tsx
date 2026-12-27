import { useMemo } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { useLocale, useTranslations } from 'next-intl';
import { type AdminAuditEntry, AuditAction } from '@sky-airlines/contracts';
import { Icons } from '@/components/icons';
import { ROUTES } from '@/config/routes';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { dateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ActionBadge } from './action-badge';
import { useDetailText } from './use-detail-text';

const LINK = 'text-primary font-medium underline underline-offset-4';

export function useJournalColumns(): ColumnDef<DataTableFeatures, AdminAuditEntry>[] {
  const t = useTranslations('journal');
  const locale = useLocale();
  const detail = useDetailText();

  return useMemo(
    () => [
      {
        id: 'action',
        header: t('action'),
        cell: ({ row }) => <ActionBadge action={row.original.action} />,
      },
      {
        id: 'target',
        header: t('target'),
        cell: ({ row: { original } }) => (
          <>
            {original.booking && (
              <Link href={`${ROUTES.bookings}/${original.booking.id}`} className={LINK}>
                {original.booking.reference ?? original.booking.id.slice(0, 8).toUpperCase()}
              </Link>
            )}
            {original.user && (
              <Link href={`${ROUTES.customers}/${original.user.id}`} className={LINK}>
                {original.user.email}
              </Link>
            )}
          </>
        ),
      },
      {
        id: 'detail',
        header: t('detail'),
        cell: ({ row: { original } }) => (
          <span
            className={cn(
              original.action === AuditAction.REFUND_RECORDED && 'text-destructive font-semibold',
            )}
          >
            {detail(original)}
          </span>
        ),
      },
      {
        id: 'q',
        accessorFn: (row) => row.author,
        header: t('author'),
        enableSorting: false,
        enableColumnFilter: true,
        meta: { label: t('search'), variant: 'text', icon: Icons.search },
        cell: ({ row }) => row.original.author,
      },
      { id: 'at', header: t('date'), cell: ({ row }) => dateTime(row.original.at, locale) },
    ],
    [t, locale, detail],
  );
}
