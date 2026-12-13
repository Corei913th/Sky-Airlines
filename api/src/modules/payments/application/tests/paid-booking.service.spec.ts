import { ConflictException } from '@nestjs/common';
import type { LoggerService } from '@/infrastructure/logger/logger';
import type { BookingConfirmationService } from '../../../bookings/application/booking-confirmation.service';
import type { PaymentSettlementRepository } from '../../domain/payment-settlement.repository';
import { PaidBookingService } from '../paid-booking.service';

describe('PaidBookingService', () => {
  const settlements = { findPaidBookingIds: jest.fn() };
  const confirmation = { confirm: jest.fn() };
  const logger = { error: jest.fn() };
  const service = new PaidBookingService(
    settlements as unknown as PaymentSettlementRepository,
    confirmation as unknown as BookingConfirmationService,
    logger as unknown as LoggerService,
  );

  beforeEach(() => jest.resetAllMocks());

  it('confirms the booking', async () => {
    await service.confirm('b1');

    expect(confirmation.confirm).toHaveBeenCalledWith('b1');
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs, for a human to refund or settle, and does not throw, when a paid booking cannot be confirmed', async () => {
    confirmation.confirm.mockRejectedValue(
      new ConflictException('Only a pending booking can be confirmed'),
    );

    await expect(service.confirm('b1')).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('refund'),
      expect.any(String),
      expect.objectContaining({ bookingId: 'b1' }),
    );
  });

  describe('confirmAll', () => {
    it('confirms every paid booking that was left, even when one of them fails', async () => {
      settlements.findPaidBookingIds.mockResolvedValue(['b1', 'b2', 'b3']);
      confirmation.confirm.mockRejectedValueOnce(new Error('boom')).mockResolvedValue(undefined);

      await service.confirmAll();

      expect(confirmation.confirm.mock.calls).toEqual([['b1'], ['b2'], ['b3']]);
    });

    it('leaves alone the payments settled in the last two minutes: their event is confirming them', async () => {
      settlements.findPaidBookingIds.mockResolvedValue([]);
      const before = Date.now();

      await service.confirmAll();

      const [settledBefore] = settlements.findPaidBookingIds.mock.calls[0] as [Date];
      expect(before - settledBefore.getTime()).toBeGreaterThanOrEqual(2 * 60_000);
    });
  });
});
