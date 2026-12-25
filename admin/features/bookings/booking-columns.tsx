import { useMemo } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { useLocale, useTranslations } from 'next-intl';
import type { AdminBookingRow } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/airline-logo';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { dateTime, flightTime, money } from '@/lib/format';
import { RowActions } from './row-actions';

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
        meta: {
          label: t('bookings.search'),
          variant: 'text',
          icon: Icons.search,
        },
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
      {
        id: 'route',
        header: t('bookings.route'),
        cell: ({ row: { original } }) => (
          <span className="grid min-w-48 whitespace-normal">
            <span className="font-medium">{original.route}</span>
            <span className="text-muted-foreground text-xs">{original.airports}</span>
          </span>
        ),
      },
      {
        id: 'airlines',
        header: t('bookings.airlines'),
        cell: ({ row }) => (
          <span className="grid gap-1">
            {row.original.airlines.map((airline) => (
              <span key={airline.code} className="flex items-center gap-2">
                <AirlineLogo airline={airline} className="size-7" />
                {airline.name}
              </span>
            ))}
          </span>
        ),
      },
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
        meta: { label: t('bookings.status') },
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
        cell: ({ row }) => <RowActions booking={row.original} />,
      },
    ],
    [t, locale],
  );
}
