import type { Prisma } from '@prisma/client';
import type { AdminReport, PaymentMethod } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import type { ReportLine } from '../../application/queries/report-lines.reader';
import { localDay } from '../../../infrastructure/persistence/prisma/queries/sales-period';
import { money } from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';

export interface MoneyRow {
  collected: Prisma.Decimal;
  refunded: Prisma.Decimal;
  fees: Prisma.Decimal;
}
export interface MethodRow {
  method: PaymentMethod;
  attempts: number;
  succeeded: number;
  collected: Prisma.Decimal;
}
export type LineRow = Omit<ReportLine, 'paidOn' | 'paid' | 'refunded' | 'fee'> &
  Record<'paid' | 'refunded' | 'fee', Prisma.Decimal> & { paidOn: Date };

const amount = (value: Prisma.Decimal) => money(value, ENV.PLATFORM_CURRENCY);

export const toMoney = ({ collected, refunded, fees }: MoneyRow) => ({
  collected: amount(collected),
  refunded: amount(refunded),
  fees: amount(fees),
});

export const toMethod = (row: MethodRow): AdminReport['methods'][number] => ({
  ...row,
  collected: amount(row.collected),
});

export const toReportLine = (row: LineRow): ReportLine => ({
  ...row,
  paidOn: localDay(row.paidOn),
  paid: money(row.paid, row.currency).amount,
  refunded: money(row.refunded, row.currency).amount,
  fee: money(row.fee, row.currency).amount,
});
