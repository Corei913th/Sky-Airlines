import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { LoggerService } from '@/infrastructure/logger/logger';
import { FlightSupplier } from '../../flights/domain/flight-supplier';
import type { BookingToConfirm } from '../domain/booking';
import { BookingRepository } from '../domain/booking.repository';
import { BookingConfirmed } from '../domain/events/booking-confirmed.event';

// An order can take two minutes to be answered: younger bookings are still being ordered.
const ORDER_GRACE_MS = 5 * 60_000;
// Duffel says a created order can take a couple of hours to show up: past that, a human decides.
const ALERT_AFTER_MS = 2 * 60 * 60_000;

@Injectable()
export class OrderRecoveryService {
  private readonly alerted = new Set<string>();

  constructor(
    private readonly bookings: BookingRepository,
    private readonly supplier: FlightSupplier,
    private readonly events: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  // An order whose answer was lost is looked up, never placed again, and its absence never fails the booking.
  async recover(): Promise<void> {
    const stuck = await this.bookings.findConfirming(new Date(Date.now() - ORDER_GRACE_MS));
    for (const { booking, since } of stuck) {
      const found = await this.recoverOne(booking);
      if (!found && Date.now() - since.getTime() >= ALERT_AFTER_MS) this.alert(booking.id);
    }
  }

  private async recoverOne(booking: BookingToConfirm): Promise<boolean> {
    try {
      const order = await this.supplier.findOrder(booking.id, booking.travellers[0].lastName);
      if (!order) return false;
      if (await this.bookings.confirm(booking.id, order)) {
        this.events.emit(
          BookingConfirmed.name,
          new BookingConfirmed(booking, order.reference, order.segments),
        );
      }
      return true;
    } catch (error) {
      // One booking that cannot be looked up must not hold back the others.
      this.logger.error(
        'Could not look for a lost order',
        error instanceof Error ? error.stack : undefined,
        { bookingId: booking.id },
      );
      return false;
    }
  }

  private alert(bookingId: string): void {
    if (this.alerted.has(bookingId)) return;
    this.alerted.add(bookingId);
    this.logger.error(
      'A paid booking has no supplier order: check Duffel, then refund or settle it by hand',
      undefined,
      { bookingId },
    );
  }
}
