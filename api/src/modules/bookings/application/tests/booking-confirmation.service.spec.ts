import {
  BadGatewayException,
  ConflictException,
  GoneException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { FlightSupplier } from '../../../flights/domain/flight-supplier';
import type { BookingRepository } from '../../domain/booking.repository';
import { BookingConfirmed } from '../../domain/events/booking-confirmed.event';
import { BookingConfirmationService } from '../booking-confirmation.service';
import { FlightOrderMapper } from '../mappers/flight-order.mapper';
import { bookingToConfirm } from './booking-to-confirm.fixture';

describe('BookingConfirmationService', () => {
  const supplier = { createOrder: jest.fn() };
  const bookings = { claimForOrder: jest.fn(), confirm: jest.fn(), fail: jest.fn() };
  const events = { emit: jest.fn() };
  const service = new BookingConfirmationService(
    supplier as unknown as FlightSupplier,
    bookings as unknown as BookingRepository,
    new FlightOrderMapper(),
    events as unknown as EventEmitter2,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    bookings.claimForOrder.mockResolvedValue(bookingToConfirm);
    bookings.confirm.mockResolvedValue(true);
  });

  it('places the order, confirms the booking with it, and announces it with the order extras', async () => {
    const order = {
      id: 'ord_1',
      reference: 'ABC123',
      segments: [{ originTerminal: '2', destinationTerminal: null, baggages: [] }],
    };
    supplier.createOrder.mockResolvedValue(order);

    await service.confirm('b1');

    expect(supplier.createOrder).toHaveBeenCalledWith(
      expect.objectContaining({ bookingId: 'b1', offerId: 'off_1' }),
    );
    expect(bookings.confirm).toHaveBeenCalledWith('b1', order);
    expect(events.emit).toHaveBeenCalledWith(
      BookingConfirmed.name,
      new BookingConfirmed(bookingToConfirm, 'ABC123', order.segments),
    );
  });

  /**
   * What: the recovery job confirmed the booking while the order was still answering.
   * Objective: the traveller never gets two confirmation mails.
   */
  it('announces nothing when the booking was already confirmed', async () => {
    supplier.createOrder.mockResolvedValue({ id: 'ord_1', reference: 'ABC123', segments: [] });
    bookings.confirm.mockResolvedValue(false);

    await service.confirm('b1');

    expect(events.emit).not.toHaveBeenCalled();
  });

  it('buys nothing when the booking cannot be claimed', async () => {
    bookings.claimForOrder.mockResolvedValue(null);

    await expect(service.confirm('b1')).rejects.toThrow(ConflictException);
    expect(supplier.createOrder).not.toHaveBeenCalled();
  });

  it.each([new GoneException(), new UnprocessableEntityException()])(
    'fails the booking when the supplier refuses the order (%s)',
    async (refusal) => {
      supplier.createOrder.mockRejectedValue(refusal);

      await expect(service.confirm('b1')).rejects.toBe(refusal);
      expect(bookings.fail).toHaveBeenCalledWith('b1');
      expect(bookings.confirm).not.toHaveBeenCalled();
      expect(events.emit).not.toHaveBeenCalled();
    },
  );

  it('leaves the booking CONFIRMING when the outcome is unknown: the order may exist', async () => {
    supplier.createOrder.mockRejectedValue(new BadGatewayException());

    await expect(service.confirm('b1')).rejects.toThrow(BadGatewayException);
    expect(bookings.fail).not.toHaveBeenCalled();
    expect(bookings.confirm).not.toHaveBeenCalled();
    expect(events.emit).not.toHaveBeenCalled();
  });
});
