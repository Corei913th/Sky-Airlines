import { NotFoundException } from '@nestjs/common';
import type { BookingService } from '../../../bookings/application/booking.service';
import type { Booking } from '../../../bookings/domain/booking';
import type { GatewayEvent, PaymentGateway } from '../../domain/payment-gateway';
import type { PaymentSettlementRepository } from '../../domain/payment-settlement.repository';
import type { PaymentEventService } from '../payment-event.service';
import { PaymentVerificationService } from '../payment-verification.service';

const pending = { id: 'b1', status: 'PENDING' } as Booking;
const paid = { id: 'b1', status: 'CONFIRMING' } as Booking;

describe('PaymentVerificationService', () => {
  const bookings = { get: jest.fn() };
  const settlements = { findLiveProviderReference: jest.fn() };
  const gateway = { retrieve: jest.fn() };
  const paymentEvents = { handle: jest.fn() };
  const service = new PaymentVerificationService(
    bookings as unknown as BookingService,
    settlements as unknown as PaymentSettlementRepository,
    gateway as unknown as PaymentGateway,
    paymentEvents as unknown as PaymentEventService,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    bookings.get.mockResolvedValueOnce(pending).mockResolvedValue(paid);
    settlements.findLiveProviderReference.mockResolvedValue('trx.1');
  });

  it('asks the provider now, handles the answer like a webhook, and gives the booking as it is afterwards', async () => {
    const event = { id: 'poll:trx.1:complete' } as GatewayEvent;
    gateway.retrieve.mockResolvedValue(event);

    await expect(service.verify('u1', 'b1')).resolves.toBe(paid);

    expect(bookings.get).toHaveBeenCalledWith('u1', 'b1');
    expect(settlements.findLiveProviderReference).toHaveBeenCalledWith('b1');
    expect(gateway.retrieve).toHaveBeenCalledWith('trx.1');
    expect(paymentEvents.handle).toHaveBeenCalledWith(event);
  });

  it('asks nobody, and gives the booking, when no payment is under way', async () => {
    settlements.findLiveProviderReference.mockResolvedValue(null);

    await expect(service.verify('u1', 'b1')).resolves.toBe(pending);
    expect(gateway.retrieve).not.toHaveBeenCalled();
  });

  it('handles nothing when the provider does not know the payment', async () => {
    gateway.retrieve.mockResolvedValue(null);

    await service.verify('u1', 'b1');

    expect(paymentEvents.handle).not.toHaveBeenCalled();
  });

  it("does not reveal, or check, someone else's booking: it is a 404 from the booking service", async () => {
    bookings.get.mockReset();
    bookings.get.mockRejectedValue(new NotFoundException());

    await expect(service.verify('u2', 'b1')).rejects.toThrow(NotFoundException);
    expect(settlements.findLiveProviderReference).not.toHaveBeenCalled();
    expect(gateway.retrieve).not.toHaveBeenCalled();
  });
});
