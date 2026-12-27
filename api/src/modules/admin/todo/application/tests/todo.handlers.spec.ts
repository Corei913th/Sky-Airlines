import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OrderRecoveryService } from '../../../../bookings/application/order-recovery.service';
import { PaymentVerificationService } from '../../../../payments/application/payment-verification.service';
import { BookingDetailReader } from '../../../bookings/application/queries/booking-detail.reader';
import { TodoRepository } from '../../domain/todo.repository';
import { HandleTodoHandler } from '../commands/handle-todo.handler';
import { RecheckBookingHandler } from '../commands/recheck-booking.handler';
import { OpenTodosReader } from '../queries/open-todos.reader';

describe('To-handle handlers', () => {
  const openTodos = { read: jest.fn() };
  const todos = { close: jest.fn() };
  const bookings = { read: jest.fn() };
  const verification = { verify: jest.fn() };
  const recovery = { recover: jest.fn() };
  let recheck: RecheckBookingHandler;
  let handle: HandleTodoHandler;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        RecheckBookingHandler,
        HandleTodoHandler,
        { provide: OpenTodosReader, useValue: openTodos },
        { provide: TodoRepository, useValue: todos },
        { provide: BookingDetailReader, useValue: bookings },
        { provide: PaymentVerificationService, useValue: verification },
        { provide: OrderRecoveryService, useValue: recovery },
      ],
    }).compile();
    recheck = module.get(RecheckBookingHandler);
    handle = module.get(HandleTodoHandler);
  });

  /**
   * Rechecks a booking that does not exist.
   * Objective: a made-up identifier reaches neither the payment provider nor the supplier.
   */
  it('asks no provider about an unknown booking', async () => {
    bookings.read.mockResolvedValue(null);

    await expect(recheck.execute('nope')).rejects.toThrow(NotFoundException);

    expect(verification.verify).not.toHaveBeenCalled();
    expect(recovery.recover).not.toHaveBeenCalled();
  });

  /**
   * Rechecks another customer's booking, not waiting for any order.
   * Objective: the payment is asked for its owner, and no order is looked up.
   */
  it('verifies the payment as the owner and leaves orders alone', async () => {
    bookings.read.mockResolvedValue({ customer: { id: 'owner' } });
    verification.verify.mockResolvedValue({ status: 'PENDING' });

    await recheck.execute('b1');

    expect(verification.verify).toHaveBeenCalledWith('owner', 'b1');
    expect(recovery.recover).not.toHaveBeenCalled();
  });

  /**
   * Rechecks a booking whose order answer was lost.
   * Objective: the order is looked up, by the same path as the job.
   */
  it('looks the order up for a booking left confirming', async () => {
    bookings.read.mockResolvedValue({ customer: { id: 'owner' } });
    verification.verify.mockResolvedValue({ status: 'CONFIRMING' });

    await recheck.execute('b1');

    expect(recovery.recover).toHaveBeenCalledTimes(1);
  });

  /**
   * Closes a lost order while the job is still searching, then after it has given up.
   * Objective: nobody is told to refund a booking that may still be ticketed.
   */
  it('keeps a lost order open for 24 hours', async () => {
    const at = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
    const dto = { case: 'ORDER_UNKNOWN', note: 'refunded' } as const;

    openTodos.read.mockResolvedValue([{ bookingId: 'b1', case: dto.case, since: at(3) }]);
    await expect(handle.execute('b1', 'admin', dto)).rejects.toThrow(ConflictException);
    openTodos.read.mockResolvedValue([{ bookingId: 'b1', case: dto.case, since: at(25) }]);
    await handle.execute('b1', 'admin', dto);

    expect(todos.close).toHaveBeenCalledTimes(1);
  });

  /**
   * Closes a case that is not open, and another booking's case.
   * Objective: nobody can silence in advance a problem that has not happened.
   */
  it('refuses to close what is not open', async () => {
    openTodos.read.mockResolvedValue([{ bookingId: 'b1', case: 'PAID_TWICE' }]);
    const note = 'refunded';

    for (const [id, todoCase] of [
      ['b1', 'ORDER_UNKNOWN'],
      ['b2', 'PAID_TWICE'],
    ] as const) {
      await expect(handle.execute(id, 'admin', { case: todoCase, note })).rejects.toThrow(
        NotFoundException,
      );
    }
    expect(todos.close).not.toHaveBeenCalled();
  });
});
