'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { AdminUser } from '@sky-airlines/contracts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { dateTime } from '@/lib/format';
import { RoleSelect } from './role-select';

const COLUMNS = ['name', 'email', 'role', 'since', 'count'] as const;

export function UsersTable({ rows }: Readonly<{ rows: AdminUser[] }>) {
  const t = useTranslations('users');
  const locale = useLocale();

  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableHead key={column}>{t(column)}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <RoleSelect user={user} />
              </TableCell>
              <TableCell>{dateTime(user.createdAt, locale)}</TableCell>
              <TableCell className="tabular-nums">{user.bookings}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
