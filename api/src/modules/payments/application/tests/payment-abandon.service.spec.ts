import { ConflictException, NotFoundException } from '@nestjs/common';
import type { BookingService } from '../../../bookings/application/booking.service';
import type { Booking } from '../../../bookings/domain/booking';
import type { GatewayEvent, PaymentGateway } from '../../domain/payment-gateway';
import type { PaymentSettlementRepository } from '../../domain/payment-settlement.repository';
import { PaymentAbandonService } from '../payment-abandon.service';
import type { PaymentEventService } from '../payment-event.service';

const before = { id: 'b1', payment: 'UNDER_WAY' } as Booking;
const after = { id: 'b1', payment: 'FAILED' } as Booking;

describe('PaymentAbandonService', () => {
  const bookings = { get: jest.fn() };
  const settlements = { findLiveProviderReference: jest.fn() };
  const gateway = { close: jest.fn(), retrieve: jest.fn() };
  const paymentEvents = { handle: jest.fn() };
  const service = new PaymentAbandonService(
    bookings as unknown as BookingService,
    settlements as unknown as PaymentSettlementRepository,
    gateway as unknown as PaymentGateway,
    paymentEvents as unknown as PaymentEventService,
  );
  const event = { id: 'mercypay:cs_1:failed' } as GatewayEvent;

  beforeEach(() => {
    jest.resetAllMocks();
    bookings.get.mockResolvedValueOnce(before).mockResolvedValue(after);
    settlements.findLiveProviderReference.mockResolvedValueOnce('cs_1').mockResolvedValue(null);
    gateway.close.mockResolvedValue(true);
    gateway.retrieve.mockResolvedValue(event);
  });

  /**
   * A card page nobody paid on.
   * Objective: it is closed, its state is recorded, and the booking comes back free to be paid.
   */
  it('closes the page and records what the provider then says', async () => {
    await expect(service.abandon('u1', 'b1')).resolves.toBe(after);
    expect(gateway.close).toHaveBeenCalledWith('cs_1');
    expect(paymentEvents.handle).toHaveBeenCalledWith(event);
  });

  /**
   * A payment the provider still holds open after the request to close it.
   * Objective: the payer cannot start a second one beside it.
   */
  it('refuses to leave a payment that stays under way', async () => {
    settlements.findLiveProviderReference.mockReset().mockResolvedValue('cs_1');

    await expect(service.abandon('u1', 'b1')).rejects.toThrow(ConflictException);
  });

  /**
   * A phone prompt, which no page can cancel.
   * Objective: nothing is asked or ended, since the payer may still approve it.
   */
  it('ends nothing when there is no page to close', async () => {
    gateway.close.mockResolvedValue(false);

    await expect(service.abandon('u1', 'b1')).rejects.toThrow(ConflictException);
    expect(gateway.retrieve).not.toHaveBeenCalled();
  });

  /**
   * A page the provider says it does not know, which may still be able to take money.
   * Objective: the attempt is not ended on that word alone.
   */
  it('keeps a page the provider does not know under way', async () => {
    settlements.findLiveProviderReference.mockReset().mockResolvedValue('cs_1');
    gateway.retrieve.mockResolvedValue(null);

    await expect(service.abandon('u1', 'b1')).rejects.toThrow(ConflictException);
    expect(paymentEvents.handle).not.toHaveBeenCalled();
  });

  /**
   * Someone else's booking.
   * Objective: nobody can close another customer's payment.
   */
  it("touches nothing on someone else's booking", async () => {
    bookings.get.mockReset().mockRejectedValue(new NotFoundException());

    await expect(service.abandon('u2', 'b1')).rejects.toThrow(NotFoundException);
    expect(gateway.close).not.toHaveBeenCalled();
  });
});
