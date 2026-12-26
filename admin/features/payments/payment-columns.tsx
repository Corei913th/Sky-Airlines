import { useMemo } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { useLocale, useTranslations } from 'next-intl';
import { PaymentMethod, type AdminPaymentRow } from '@sky-airlines/contracts';
import { AttemptBadge } from '@/components/attempt-badge';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { dateTime, money } from '@/lib/format';
import { PaymentActions } from './payment-actions';

export function usePaymentColumns(): ColumnDef<DataTableFeatures, AdminPaymentRow>[] {
  const t = useTranslations();
  const locale = useLocale();

  return useMemo(
    () => [
      {
        id: 'q',
        accessorFn: (row) => row.reference,
        header: t('payments.transaction'),
        enableSorting: false,
        enableHiding: false,
        enableColumnFilter: true,
        meta: { label: t('payments.search'), variant: 'text', icon: Icons.search },
        cell: ({ row: { original } }) => (
          <span className="grid font-mono text-xs">
            <Link
              href={`/payments/${encodeURIComponent(original.reference)}`}
              className="text-primary font-medium underline underline-offset-4"
            >
              {original.reference}
            </Link>
            <span className="text-muted-foreground">{original.providerReference}</span>
          </span>
        ),
      },
      {
        id: 'status',
        header: t('bookings.status'),
        cell: ({ row }) => <AttemptBadge status={row.original.status} />,
      },
      {
        id: 'amount',
        accessorFn: (row) => row.amount.amount,
        meta: { label: t('bookings.amount') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} label={t('bookings.amount')} />
        ),
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">{money(row.original.amount, locale)}</span>
        ),
      },
      {
        id: 'method',
        accessorFn: (row) => row.method,
        header: t('payments.method'),
        enableSorting: false,
        enableColumnFilter: true,
        meta: {
          label: t('payments.method'),
          variant: 'select',
          options: Object.values(PaymentMethod).map((value) => ({
            value,
            label: t(`method.${value}`),
          })),
        },
        cell: ({ row }) => t(`method.${row.original.method}`),
      },
      {
        id: 'customer',
        header: t('bookings.customer'),
        cell: ({ row }) => (
          <PersonAvatar name={row.original.customer.name} detail={row.original.customer.email} />
        ),
      },
      {
        id: 'booking',
        header: t('payments.booking'),
        cell: ({ row: { original } }) => (
          <Link
            href={`/bookings/${original.bookingId}?tab=payments`}
            className="text-primary font-medium underline underline-offset-4"
          >
            {original.bookingReference ?? original.bookingId.slice(0, 8).toUpperCase()}
          </Link>
        ),
      },
      {
        id: 'createdAt',
        accessorFn: (row) => row.createdAt,
        meta: { label: t('payments.date') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} label={t('payments.date')} />
        ),
        cell: ({ row }) => dateTime(row.original.createdAt, locale),
      },
      { id: 'actions', cell: ({ row }) => <PaymentActions payment={row.original} /> },
    ],
    [t, locale],
  );
}
