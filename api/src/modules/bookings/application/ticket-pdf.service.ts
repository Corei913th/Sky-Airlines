import { ConflictException, Injectable } from '@nestjs/common';
import { StorageProvider } from '@/infrastructure/storage/abstracts/storage-provider';
import { BookingStatus } from '../domain/booking';
import { TicketPdfGenerator } from '../domain/ticket-pdf-generator';
import { ticketStorageKey } from '../domain/ticket-storage-key';
import { BookingService } from './booking.service';

@Injectable()
export class TicketPdfService {
  constructor(
    private readonly bookings: BookingService,
    private readonly storage: StorageProvider,
    private readonly ticketPdfGenerator: TicketPdfGenerator,
  ) {}

  async get(userId: string, id: string): Promise<Buffer> {
    const booking = await this.bookings.get(userId, id);
    if (booking.status !== BookingStatus.CONFIRMED || !booking.reference) {
      throw new ConflictException({
        message: 'Only a confirmed booking has a ticket',
        data: { code: 'NOT_CONFIRMED' },
      });
    }

    const key = ticketStorageKey(booking.id);
    try {
      return await this.storage.retrieve(key);
    } catch {
      // Never stored (confirmed before this existed, or a past storage failure): rebuild it from the booking
      // snapshot. Terminal and baggage are not in it (never persisted, see ADR 0004), so they're absent here.
      const pdf = await this.ticketPdfGenerator.generate({
        reference: booking.reference,
        ticketNumber: booking.id,
        travellers: booking.travellers,
        slices: booking.slices,
        bookedAt: booking.createdAt,
      });
      await this.storage.store(key, pdf);
      return pdf;
    }
  }
}
