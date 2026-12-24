import { useMemo } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { useLocale, useTranslations } from 'next-intl';
import type { AdminBookingRow } from '@sky-airlines/contracts';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import { buttonVariants } from '@/components/ui/button';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { dateTime, flightTime, money } from '@/lib/format';

const STATUSES = ['PENDING', 'CONFIRMING', 'CONFIRMED', 'FAILED', 'CANCELLED', 'EXPIRED'] as const;

export function useBookingColumns(): ColumnDef<DataTableFeatures, AdminBookingRow>[] {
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
            href={`/bookings/${original.id}`}
            className="text-primary font-medium underline underline-offset-4"
          >
            {original.reference ?? original.id.slice(0, 8).toUpperCase()}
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
      { id: 'route', header: t('bookings.route'), cell: ({ row }) => row.original.route },
      {
        id: 'departure',
        header: t('bookings.departure'),
        cell: ({ row: { original } }) =>
          original.departingAt && flightTime(original.departingAt, locale),
      },
      {
        id: 'total',
        accessorFn: (row) => row.total.amount,
        meta: { label: t('bookings.amount') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} label={t('bookings.amount')} />
        ),
        cell: ({ row }) => (
          <span className="tabular-nums">{money(row.original.total, locale)}</span>
        ),
      },
      {
        id: 'status',
        accessorFn: (row) => row.status,
        header: t('bookings.status'),
        enableSorting: false,
        enableColumnFilter: true,
        meta: {
          label: t('bookings.status'),
          variant: 'select',
          options: STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
        },
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'payment',
        header: t('bookings.payment'),
        cell: ({ row }) => <PaymentBadge payment={row.original.payment} />,
      },
      {
        id: 'createdAt',
        accessorFn: (row) => row.createdAt,
        meta: { label: t('bookings.created') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} label={t('bookings.created')} />
        ),
        cell: ({ row }) => dateTime(row.original.createdAt, locale),
      },
      {
        id: 'actions',
        cell: ({ row }) => (
          <Link
            href={`/bookings/${row.original.id}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <Icons.arrowRight />
            {t('bookings.open')}
          </Link>
        ),
      },
    ],
    [t, locale],
  );
}
