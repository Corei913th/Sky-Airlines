import { ConflictException, Injectable, UnprocessableEntityException } from '@nestjs/common';
import type { RecordRefundDto } from '@sky-airlines/contracts';
import { RefundOutcome, RefundRepository } from '../../domain/refund.repository';

@Injectable()
export class RecordRefundHandler {
  constructor(private readonly refunds: RefundRepository) {}

  async execute(bookingId: string, authorId: string, dto: RecordRefundDto): Promise<void> {
    const outcome = await this.refunds.record(bookingId, authorId, dto);
    if (outcome === RefundOutcome.DUPLICATE) {
      throw new ConflictException('This refund is already recorded');
    }
    if (outcome === RefundOutcome.TOO_MUCH) {
      throw new UnprocessableEntityException('More than what is left to refund');
    }
  }
}
