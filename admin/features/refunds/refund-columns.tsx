import { useMemo } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { useLocale, useTranslations } from 'next-intl';
import type { AdminRefundRow } from '@sky-airlines/contracts';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { StatusBadge } from '@/components/status-badge';
import { ROUTES } from '@/config/routes';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { dateTime, money } from '@/lib/format';
import { cn } from '@/lib/utils';

export function useRefundColumns(): ColumnDef<DataTableFeatures, AdminRefundRow>[] {
  const t = useTranslations();
  const locale = useLocale();

  return useMemo(
    () => [
      {
        id: 'q',
        accessorFn: (row) => row.reference,
        header: t('bookings.reference'),
        enableSorting: false,
        enableHiding: false,
        enableColumnFilter: true,
        meta: { label: t('bookings.search'), variant: 'text', icon: Icons.search },
        cell: ({ row: { original } }) => (
          <Link
            href={`${ROUTES.bookings}/${original.bookingId}?tab=payments`}
            className="text-primary font-mono font-medium underline underline-offset-4"
          >
            {original.reference ?? original.bookingId.slice(0, 8).toUpperCase()}
          </Link>
        ),
      },
      {
        id: 'customer',
        header: t('bookings.customer'),
        cell: ({ row }) => (
          <PersonAvatar name={row.original.customer.name} detail={row.original.customer.email} />
        ),
      },
      {
        id: 'status',
        header: t('bookings.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'paid',
        header: t('bookings.paid'),
        cell: ({ row }) => money(row.original.paid, locale),
      },
      {
        id: 'refunded',
        header: t('refunds.refunded'),
        cell: ({ row }) => money(row.original.refunded, locale),
      },
      {
        id: 'left',
        header: t('refunds.toReturn'),
        cell: ({ row: { original } }) => (
          <span
            className={cn(
              'font-semibold tabular-nums',
              Number(original.left.amount) > 0 && 'text-destructive',
            )}
          >
            {money(original.left, locale)}
          </span>
        ),
      },
      {
        id: 'cancelledAt',
        header: t('cancellation.cancelledOn'),
        cell: ({ row }) =>
          row.original.cancelledAt ? dateTime(row.original.cancelledAt, locale) : '—',
      },
    ],
    [t, locale],
  );
}
