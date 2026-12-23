import { Injectable } from '@nestjs/common';
import { LoggerService } from '@/infrastructure/logger/logger';
import { BookingConfirmationService } from '../../bookings/application/booking-confirmation.service';
import { PaymentSettlementRepository } from '../domain/payment-settlement.repository';

// A payment settled less than this long ago is being confirmed by its event: the catch-up leaves it alone.
const CATCH_UP_DELAY_MS = 2 * 60_000;

@Injectable()
export class PaidBookingService {
  constructor(
    private readonly settlements: PaymentSettlementRepository,
    private readonly confirmation: BookingConfirmationService,
    private readonly logger: LoggerService,
  ) {}

  // The payer already paid: a failure here is nobody's request to answer, so it is logged for a human to refund or settle.
  async confirm(bookingId: string): Promise<void> {
    try {
      await this.confirmation.confirm(bookingId);
    } catch (error) {
      this.logger.error(
        'A paid booking could not be confirmed: refund it or settle it by hand',
        error instanceof Error ? error.stack : undefined,
        { bookingId, cause: error instanceof Error ? error.message : String(error) },
      );
    }
  }

  async confirmAll(): Promise<void> {
    const ids = await this.settlements.findPaidBookingIds(new Date(Date.now() - CATCH_UP_DELAY_MS));
    for (const id of ids) await this.confirm(id);
  }
}
