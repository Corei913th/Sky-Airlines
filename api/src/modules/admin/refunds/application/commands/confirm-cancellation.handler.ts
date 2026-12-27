import { ConflictException, Injectable } from '@nestjs/common';
import { FlightSupplier } from '../../../../flights/domain/flight-supplier';
import { CancellationRepository } from '../../domain/cancellation.repository';
import { CancellationReader } from '../queries/cancellation.reader';

@Injectable()
export class ConfirmCancellationHandler {
  constructor(
    private readonly cancellations: CancellationRepository,
    private readonly stored: CancellationReader,
    private readonly supplier: FlightSupplier,
  ) {}

  async execute(bookingId: string, quoteId: string, authorId: string): Promise<void> {
    const stored = await this.stored.read(bookingId);
    // Only the quote on screen: a newer one may return less.
    if (stored?.quoteId !== quoteId) throw new ConflictException('This quote is out of date');
    if (stored.confirmedAt) return;

    if (!(await this.cancellations.claim(bookingId, quoteId))) {
      throw new ConflictException('This cancellation is already being confirmed');
    }
    try {
      // Asked first: after a lost answer the order may already be cancelled.
      const current = await this.supplier.getCancellation(quoteId);
      const confirmed = current.confirmedAt
        ? current
        : await this.supplier.confirmCancellation(quoteId);
      await this.cancellations.complete(bookingId, confirmed, authorId);
    } catch (error) {
      await this.cancellations.release(bookingId);
      throw error;
    }
  }
}
