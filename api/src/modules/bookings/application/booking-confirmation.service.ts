import {
  ConflictException,
  GoneException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { FlightOrder } from '../../flights/domain/flight-order';
import { FlightSupplier } from '../../flights/domain/flight-supplier';
import type { BookingToConfirm } from '../domain/booking';
import { BookingRepository } from '../domain/booking.repository';
import { BookingConfirmed } from '../domain/events/booking-confirmed.event';
import { FlightOrderMapper } from './mappers/flight-order.mapper';

/** Internal: called once the customer has paid, never from a route. */
@Injectable()
export class BookingConfirmationService {
  constructor(
    private readonly supplier: FlightSupplier,
    private readonly bookings: BookingRepository,
    private readonly orderMapper: FlightOrderMapper,
    private readonly events: EventEmitter2,
  ) {}

  // Claiming first makes the order at most once per booking: a second call finds nothing to claim.
  async confirm(bookingId: string): Promise<void> {
    const booking = await this.bookings.claimForOrder(bookingId);
    if (!booking) throw new ConflictException('Only a pending booking can be confirmed');

    await this.record(booking, await this.placeOrder(booking));
  }

  // Both the order's answer and the recovery job end here: only the one that writes announces it.
  async record(booking: BookingToConfirm, order: FlightOrder): Promise<void> {
    if (!(await this.bookings.confirm(booking.id, order))) return;
    this.events.emit(
      BookingConfirmed.name,
      new BookingConfirmed(booking, order.reference, order.segments),
    );
  }

  // Only a refusal that bought nothing fails the booking. Any other error leaves it CONFIRMING: the order may exist.
  private async placeOrder(booking: BookingToConfirm): Promise<FlightOrder> {
    try {
      return await this.supplier.createOrder(this.orderMapper.toNewOrder(booking));
    } catch (error) {
      if (error instanceof GoneException || error instanceof UnprocessableEntityException) {
        await this.bookings.fail(booking.id);
      }
      throw error;
    }
  }
}
