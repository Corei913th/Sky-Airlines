import { BadGatewayException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { LoggerService } from '@/infrastructure/logger/logger';
import type { FlightSupplier } from '../../../flights/domain/flight-supplier';
import type { BookingRepository } from '../../domain/booking.repository';
import { BookingConfirmed } from '../../domain/events/booking-confirmed.event';
import { BookingConfirmationService } from '../booking-confirmation.service';
import { FlightOrderMapper } from '../mappers/flight-order.mapper';
import { OrderRecoveryService } from '../order-recovery.service';
import { bookingToConfirm } from './booking-to-confirm.fixture';

const MINUTE = 60_000;
const NOW = new Date('2030-01-01T12:00:00Z');

describe('OrderRecoveryService', () => {
  const supplier = { findOrder: jest.fn(), createOrder: jest.fn() };
  const bookings = { findConfirming: jest.fn(), confirm: jest.fn(), fail: jest.fn() };
  const events = { emit: jest.fn() };
  const logger = { error: jest.fn() };
  const order = { id: 'ord_1', reference: 'ABC123', segments: [] };
  let service: OrderRecoveryService;

  const stuckFor = (minutes: number, id = 'b1') => ({
    booking: { ...bookingToConfirm, id },
    since: new Date(NOW.getTime() - minutes * MINUTE),
  });

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: NOW });
    bookings.confirm.mockResolvedValue(true);
    service = new OrderRecoveryService(
      bookings as unknown as BookingRepository,
      supplier as unknown as FlightSupplier,
      new BookingConfirmationService(
        supplier as unknown as FlightSupplier,
        bookings as unknown as BookingRepository,
        new FlightOrderMapper(),
        events as unknown as EventEmitter2,
      ),
      logger as unknown as LoggerService,
    );
  });

  afterEach(() => jest.useRealTimers());

  /**
   * What: the youngest and oldest bookings searched.
   * Objective: leave an order in flight alone, and never ticket a booking refunded a day later.
   */
  it('only takes bookings claimed between 24 hours and 5 minutes ago', async () => {
    bookings.findConfirming.mockResolvedValue([]);

    await service.recover();

    expect(bookings.findConfirming).toHaveBeenCalledWith(
      new Date(NOW.getTime() - 24 * 60 * MINUTE),
      new Date(NOW.getTime() - 5 * MINUTE),
    );
    expect(supplier.findOrder).not.toHaveBeenCalled();
  });

  /**
   * What: the supplier did buy the order whose answer was lost.
   * Objective: the paying traveller gets the ticket, without a second purchase.
   */
  it('confirms the booking with the order found and announces it', async () => {
    bookings.findConfirming.mockResolvedValue([stuckFor(10)]);
    supplier.findOrder.mockResolvedValue(order);

    await service.recover();

    expect(supplier.findOrder).toHaveBeenCalledWith('b1', 'Lovelace');
    expect(bookings.confirm).toHaveBeenCalledWith('b1', order);
    expect(events.emit).toHaveBeenCalledWith(
      BookingConfirmed.name,
      new BookingConfirmed({ ...bookingToConfirm, id: 'b1' }, 'ABC123', []),
    );
    expect(supplier.createOrder).not.toHaveBeenCalled();
  });

  /**
   * What: somebody else confirmed the booking between the search and the write.
   * Objective: the traveller never gets two confirmation mails.
   */
  it('announces nothing when the booking was already confirmed', async () => {
    bookings.findConfirming.mockResolvedValue([stuckFor(10)]);
    supplier.findOrder.mockResolvedValue(order);
    bookings.confirm.mockResolvedValue(false);

    await service.recover();

    expect(events.emit).not.toHaveBeenCalled();
    expect(logger.error).not.toHaveBeenCalled();
  });

  /**
   * What: the supplier shows no order, hours later.
   * Objective: absence proves nothing, so never fail the booking nor buy again.
   */
  it('neither fails nor reorders a booking with no order', async () => {
    bookings.findConfirming.mockResolvedValue([stuckFor(23 * 60)]);
    supplier.findOrder.mockResolvedValue(null);

    await service.recover();

    expect(bookings.fail).not.toHaveBeenCalled();
    expect(bookings.confirm).not.toHaveBeenCalled();
    expect(supplier.createOrder).not.toHaveBeenCalled();
  });

  /**
   * What: the two hour limit, one minute before and exactly on it, over repeated runs.
   * Objective: a human is warned once, not every 5 minutes, and not too early.
   */
  it('alerts once, from 2 hours on', async () => {
    supplier.findOrder.mockResolvedValue(null);
    bookings.findConfirming.mockResolvedValue([stuckFor(119)]);
    await service.recover();
    expect(logger.error).not.toHaveBeenCalled();

    bookings.findConfirming.mockResolvedValue([stuckFor(120)]);
    await service.recover();
    await service.recover();

    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  /**
   * What: the supplier is down for one booking and answers for the next.
   * Objective: one failure does not starve the other travellers.
   */
  it('goes on to the next booking when a search fails', async () => {
    bookings.findConfirming.mockResolvedValue([stuckFor(10, 'b1'), stuckFor(10, 'b2')]);
    supplier.findOrder.mockRejectedValueOnce(new BadGatewayException()).mockResolvedValue(order);

    await service.recover();

    expect(bookings.confirm).toHaveBeenCalledTimes(1);
    expect(bookings.confirm).toHaveBeenCalledWith('b2', order);
  });
});
