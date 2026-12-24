import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, type HandleTodoDto, TodoCase } from '@sky-airlines/contracts';
import { OrderRecoveryService } from '../../../bookings/application/order-recovery.service';
import { PaymentVerificationService } from '../../../payments/application/payment-verification.service';
import { AdminBookingRepository } from '../../domain/repositories/admin-booking.repository';
import { TodoRepository } from '../../domain/repositories/todo.repository';

// The recovery job looks for a lost order this long: before that, a ticket may still be issued.
const SEARCH_ENDS_MS = 24 * 60 * 60_000;

@Injectable()
export class TodoService {
  constructor(
    private readonly todos: TodoRepository,
    private readonly bookings: AdminBookingRepository,
    private readonly verification: PaymentVerificationService,
    private readonly recovery: OrderRecoveryService,
  ) {}

  // Asks the providers again, as the jobs do. It never places an order itself.
  async recheck(bookingId: string): Promise<void> {
    const found = await this.bookings.findById(bookingId);
    if (!found) throw new NotFoundException('Booking not found');

    const booking = await this.verification.verify(found.customer.id, bookingId);
    if (booking.status === BookingStatus.CONFIRMING) await this.recovery.recover();
  }

  // Only a case that is open now can be closed: nobody silences a problem that has not happened yet.
  async handle(bookingId: string, authorId: string, dto: HandleTodoDto): Promise<void> {
    const open = await this.todos.findOpen();
    const found = open.find((todo) => todo.bookingId === bookingId && todo.case === dto.case);
    if (!found) throw new NotFoundException('No such case to handle');
    if (
      dto.case === TodoCase.ORDER_UNKNOWN &&
      Date.now() - Date.parse(found.since) < SEARCH_ENDS_MS
    ) {
      throw new ConflictException('The order is still being looked for');
    }
    await this.todos.close(bookingId, authorId, dto);
  }
}
