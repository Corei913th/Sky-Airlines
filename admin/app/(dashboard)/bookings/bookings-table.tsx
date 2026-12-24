'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { AdminBookingRow } from '@sky-airlines/contracts';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { dateTime, flightTime, money } from '@/lib/format';

const COLUMNS = [
  'reference',
  'customer',
  'route',
  'departure',
  'amount',
  'status',
  'payment',
  'created',
] as const;

export function BookingsTable({ rows }: Readonly<{ rows: AdminBookingRow[] }>) {
  const t = useTranslations('bookings');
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
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <Link href={`/bookings/${row.id}`} className="font-medium underline">
                  {row.reference ?? row.id.slice(0, 8).toUpperCase()}
                </Link>
              </TableCell>
              <TableCell>{row.customer.email}</TableCell>
              <TableCell>{row.route}</TableCell>
              <TableCell>{row.departingAt && flightTime(row.departingAt, locale)}</TableCell>
              <TableCell className="tabular-nums">{money(row.total, locale)}</TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell>
                <PaymentBadge payment={row.payment} />
              </TableCell>
              <TableCell>{dateTime(row.createdAt, locale)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
