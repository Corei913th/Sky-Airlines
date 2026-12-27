import { ConflictException, Injectable } from '@nestjs/common';
import { LoggerService } from '@/infrastructure/logger/logger';
import { FlightSupplier } from '../../../flights/domain/flight-supplier';
import { CancellationRepository } from '../../domain/repositories/cancellation.repository';

const notCancellable = () => new ConflictException('Only a confirmed booking can be cancelled');

@Injectable()
export class CancellationService {
  constructor(
    private readonly cancellations: CancellationRepository,
    private readonly supplier: FlightSupplier,
    private readonly logger: LoggerService,
  ) {}

  async quote(bookingId: string): Promise<void> {
    const orderId = await this.cancellations.orderOf(bookingId);
    if (!orderId) throw notCancellable();
    // An earlier confirmation whose answer was lost: the order is already cancelled.
    const earlier = await this.cancellations.find(bookingId);
    if (earlier) {
      const current = await this.supplier.getCancellation(earlier.quoteId);
      if (current.confirmedAt) return this.cancellations.complete(bookingId, current);
    }
    const quote = await this.supplier.quoteCancellation(orderId);
    await this.cancellations.saveQuote(bookingId, quote);
  }

  async confirm(bookingId: string, quoteId: string, authorId: string): Promise<void> {
    const stored = await this.cancellations.find(bookingId);
    // Only the quote on screen: a newer one may return less.
    if (stored?.quoteId !== quoteId) throw new ConflictException('This quote is out of date');
    if (stored.confirmedAt) return;

    // Asked first: after a lost answer the order may already be cancelled.
    const current = await this.supplier.getCancellation(quoteId);
    const confirmed = current.confirmedAt
      ? current
      : await this.supplier.confirmCancellation(quoteId);
    await this.cancellations.complete(bookingId, confirmed);
    this.logger.info('A booking was cancelled', { bookingId, by: authorId });
  }
}
