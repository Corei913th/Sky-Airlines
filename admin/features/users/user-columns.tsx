import { useMemo } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { useLocale, useTranslations } from 'next-intl';
import { UserRole, type AdminUser } from '@sky-airlines/contracts';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/config/routes';
import { buttonVariants } from '@/components/ui/button';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { dateTime } from '@/lib/format';
import { RoleActions } from './role-actions';

export function useUserColumns(): ColumnDef<DataTableFeatures, AdminUser>[] {
  const t = useTranslations();
  const locale = useLocale();

  return useMemo(
    () => [
      {
        id: 'name',
        accessorFn: (row) => row.name,
        enableHiding: false,
        meta: { label: t('users.name') },
        header: ({ column }) => <DataTableColumnHeader column={column} label={t('users.name')} />,
        cell: ({ row: { original } }) => (
          <Link
            href={`${ROUTES.customers}/${original.id}`}
            className="flex items-center gap-2 underline-offset-4 hover:underline"
          >
            <PersonAvatar name={original.name} detail={original.email} />
            {original.deactivatedAt && (
              <Badge variant="destructive">{t('customer.deactivated')}</Badge>
            )}
          </Link>
        ),
      },
      {
        id: 'q',
        accessorFn: (row) => row.email,
        header: t('users.email'),
        enableSorting: false,
        enableHiding: false,
        enableColumnFilter: true,
        meta: { label: t('users.search'), variant: 'text', icon: Icons.search },
        cell: ({ row }) => row.original.email,
      },
      {
        id: 'role',
        header: t('users.role'),
        cell: ({ row }) => (
          <Badge variant={row.original.role === UserRole.CLIENT ? 'outline' : 'default'}>
            {t(`roles.${row.original.role}`)}
          </Badge>
        ),
      },
      {
        id: 'createdAt',
        accessorFn: (row) => row.createdAt,
        meta: { label: t('users.since') },
        header: ({ column }) => <DataTableColumnHeader column={column} label={t('users.since')} />,
        cell: ({ row }) => dateTime(row.original.createdAt, locale),
      },
      {
        id: 'bookings',
        header: t('users.count'),
        cell: ({ row }) => <span className="tabular-nums">{row.original.bookings}</span>,
      },
      {
        id: 'actions',
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Link
              href={`${ROUTES.customers}/${row.original.id}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              {t('users.open')}
            </Link>
            <RoleActions user={row.original} />
          </div>
        ),
      },
    ],
    [t, locale],
  );
}
