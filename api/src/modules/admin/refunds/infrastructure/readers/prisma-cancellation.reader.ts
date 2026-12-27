import { Injectable } from '@nestjs/common';
import type { AdminCancellation } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { money } from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';
import { CancellationReader } from '../../application/queries/cancellation.reader';

@Injectable()
export class PrismaCancellationReader implements CancellationReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(bookingId: string): Promise<AdminCancellation | null> {
    const row = await this.prisma.bookingCancellation.findUnique({ where: { bookingId } });
    if (!row?.duffelCancellationId) return null;
    const { refundAmount, refundCurrency } = row;
    return {
      quoteId: row.duffelCancellationId,
      supplierRefund: refundAmount && refundCurrency ? money(refundAmount, refundCurrency) : null,
      refundTo: row.refundTo,
      confirmedAt: row.confirmedAt?.toISOString() ?? null,
    };
  }
}
