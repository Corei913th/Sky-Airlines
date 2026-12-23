import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { LoggerService } from '@/infrastructure/logger/logger';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { StorageProvider } from '@/infrastructure/storage/abstracts/storage-provider';
import type { FlightSlice } from '../../../flights/domain/flight-offer';
import type { OrderSegmentExtras } from '../../../flights/domain/flight-order';
import { BookingConfirmed } from '../../domain/events/booking-confirmed.event';
import type { TicketSlice } from '../../domain/ticket-pdf-generator';
import { TicketPdfGenerator } from '../../domain/ticket-pdf-generator';
import { ticketStorageKey } from '../../domain/ticket-storage-key';
import { buildBookingConfirmationMail } from './booking-confirmation-mail';

@Injectable()
export class SendBookingConfirmationMailListener {
  constructor(
    private readonly mail: AbstractMailService,
    private readonly ticketPdfGenerator: TicketPdfGenerator,
    private readonly storage: StorageProvider,
    private readonly logger: LoggerService,
  ) {}

  @OnEvent(BookingConfirmed.name)
  async handle({ booking, reference, segments }: BookingConfirmed): Promise<void> {
    const pdf = await this.renderTicket(booking, reference, segments);

    await this.mail.sendMail({
      to: booking.contact.email,
      ...buildBookingConfirmationMail(booking, reference),
      attachments: pdf && [
        { filename: `billet-${reference}.pdf`, content: pdf, contentType: 'application/pdf' },
      ],
    });
    if (!pdf) return;

    // The mail already carries the ticket: a storage failure here is not the customer's problem, log it for a human to backfill.
    try {
      await this.storage.store(ticketStorageKey(booking.id), pdf);
    } catch (error) {
      this.logger.error(
        'Failed to store the e-ticket PDF; the download route will 404 for it',
        error instanceof Error ? error.stack : undefined,
        { bookingId: booking.id },
      );
    }
  }

  // The traveller must get the confirmation even without the PDF: the download route renders it again later.
  private async renderTicket(
    booking: BookingConfirmed['booking'],
    reference: string,
    segments: OrderSegmentExtras[],
  ): Promise<Buffer | undefined> {
    try {
      return await this.ticketPdfGenerator.generate({
        reference,
        ticketNumber: booking.id,
        travellers: booking.travellers,
        slices: withExtras(booking.slices, segments),
        bookedAt: booking.createdAt,
      });
    } catch (error) {
      this.logger.error(
        'Failed to render the e-ticket PDF; the confirmation is mailed without it',
        error instanceof Error ? error.stack : undefined,
        { bookingId: booking.id },
      );
      return undefined;
    }
  }
}

// `segments` is flat, in the same slice-then-segment order as `slices`.
function withExtras(slices: FlightSlice[], segments: OrderSegmentExtras[]): TicketSlice[] {
  let i = 0;
  return slices.map((slice) => ({
    ...slice,
    segments: slice.segments.map((segment) => ({ ...segment, ...segments[i++] })),
  }));
}
