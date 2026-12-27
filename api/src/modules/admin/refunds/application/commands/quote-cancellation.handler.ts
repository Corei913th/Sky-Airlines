import { ConflictException, Injectable } from '@nestjs/common';
import { FlightSupplier } from '../../../../flights/domain/flight-supplier';
import { CancellationRepository } from '../../domain/cancellation.repository';
import { CancellationReader } from '../queries/cancellation.reader';

@Injectable()
export class QuoteCancellationHandler {
  constructor(
    private readonly cancellations: CancellationRepository,
    private readonly stored: CancellationReader,
    private readonly supplier: FlightSupplier,
  ) {}

  async execute(bookingId: string, authorId: string): Promise<void> {
    const orderId = await this.cancellations.orderOf(bookingId);
    if (!orderId) throw new ConflictException('Only a confirmed booking can be cancelled');
    // An earlier confirmation whose answer was lost: the order is already cancelled.
    const earlier = await this.stored.read(bookingId);
    if (earlier) {
      const current = await this.supplier.getCancellation(earlier.quoteId);
      if (current.confirmedAt) return this.cancellations.complete(bookingId, current, authorId);
    }
    const quote = await this.supplier.quoteCancellation(orderId);
    await this.cancellations.saveQuote(bookingId, quote);
  }
}
