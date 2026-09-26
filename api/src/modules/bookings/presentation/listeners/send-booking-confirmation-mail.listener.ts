import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { BookingConfirmed } from '../../domain/events/booking-confirmed.event';
import { buildBookingConfirmationMail } from './booking-confirmation-mail';

@Injectable()
export class SendBookingConfirmationMailListener {
  constructor(private readonly mail: AbstractMailService) {}

  @OnEvent(BookingConfirmed.name)
  async handle({ booking, reference }: BookingConfirmed): Promise<void> {
    await this.mail.sendMail({
      to: booking.contact.email,
      ...buildBookingConfirmationMail(booking, reference),
    });
  }
}
