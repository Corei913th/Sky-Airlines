import {
  BadGatewayException,
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { PayDto } from '@sky-airlines/contracts';
import type { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import type { BookingService } from '../../../bookings/application/booking.service';
import type { Booking } from '../../../bookings/domain/booking';
import type { PaymentGateway } from '../../domain/payment-gateway';
import { PaymentService } from '../payment.service';

const booking = {
  id: 'b1',
  status: 'PENDING',
  expiresAt: new Date(Date.now() + 60 * 60_000),
  total: { amount: '72156', currency: 'XAF' },
} as Booking;

const card: PayDto = { method: 'CARD', acceptTerms: true };
const mobile: PayDto = {
  method: 'MOBILE_MONEY',
  acceptTerms: true,
  operator: 'MTN',
  phone: '+237670000000',
};
const attempt = {
  id: 'a1',
  reference: 'att_1',
  method: 'CARD',
  authorizationUrl: null,
  created: true,
};
const gatewayPayment = { providerReference: 'trx.1', authorizationUrl: 'https://pay/1' };

describe('PaymentService', () => {
  const bookings = { get: jest.fn() };
  const users = { findById: jest.fn() };
  const payments = {
    startAttempt: jest.fn(),
    recordInitialization: jest.fn(),
    failAttempt: jest.fn(),
  };
  const gateway = { initialize: jest.fn(), charge: jest.fn() };
  const service = new PaymentService(
    bookings as unknown as BookingService,
    users as unknown as UserRepository,
    payments,
    gateway as unknown as PaymentGateway,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    bookings.get.mockResolvedValue(booking);
    users.findById.mockResolvedValue({
      email: 'ada@example.com',
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
    payments.startAttempt.mockResolvedValue(attempt);
    gateway.initialize.mockResolvedValue(gatewayPayment);
    gateway.charge.mockResolvedValue(gatewayPayment.providerReference);
  });

  describe('by card', () => {
    it("starts a payment of the booking's total for the payer, and sends them to the hosted page", async () => {
      await expect(service.pay('u1', 'b1', card)).resolves.toEqual({
        action: 'REDIRECT',
        authorizationUrl: 'https://pay/1',
      });

      expect(bookings.get).toHaveBeenCalledWith('u1', 'b1');
      expect(payments.startAttempt).toHaveBeenCalledWith('b1', booking.total, 'CARD');
      expect(gateway.initialize).toHaveBeenCalledWith({
        reference: 'att_1',
        bookingId: 'b1',
        amount: booking.total,
        email: 'ada@example.com',
        name: 'Ada Lovelace',
        method: 'CARD',
      });
      expect(payments.recordInitialization).toHaveBeenCalledWith('a1', gatewayPayment);
      expect(gateway.charge).not.toHaveBeenCalled();
    });

    it('gives the same page back to a payer who asks again, and asks the gateway nothing', async () => {
      payments.startAttempt.mockResolvedValue({
        ...attempt,
        created: false,
        authorizationUrl: 'https://pay/1',
      });

      await expect(service.pay('u1', 'b1', card)).resolves.toEqual({
        action: 'REDIRECT',
        authorizationUrl: 'https://pay/1',
      });
      expect(gateway.initialize).not.toHaveBeenCalled();
    });

    it('asks to try again while the first request has not had its answer yet', async () => {
      payments.startAttempt.mockResolvedValue({ ...attempt, created: false });

      await expect(service.pay('u1', 'b1', card)).rejects.toThrow(ConflictException);
      expect(gateway.initialize).not.toHaveBeenCalled();
    });
  });

  describe('by mobile money, charged directly', () => {
    beforeEach(() => {
      payments.startAttempt.mockResolvedValue({ ...attempt, method: 'MOBILE_MONEY' });
    });

    it('starts the payment, then charges the phone with the provider reference: no page for the payer', async () => {
      await expect(service.pay('u1', 'b1', mobile)).resolves.toEqual({
        action: 'CONFIRM_ON_PHONE',
        authorizationUrl: null,
      });

      expect(payments.startAttempt).toHaveBeenCalledWith('b1', booking.total, 'MOBILE_MONEY');
      expect(gateway.charge).toHaveBeenCalledWith(
        expect.objectContaining({ providerReference: 'trx.1', reference: 'att_1' }),
        mobile,
      );
    });

    it('charges only after the payment is recorded', async () => {
      const order: string[] = [];
      payments.recordInitialization.mockImplementation(() => order.push('recorded'));
      gateway.charge.mockImplementation(() => {
        order.push('charged');
        return Promise.resolve(gatewayPayment.providerReference);
      });

      await service.pay('u1', 'b1', mobile);

      expect(order).toEqual(['recorded', 'charged']);
    });

    /**
     * A provider that only names the payment once the phone is charged.
     * Objective: its reference is kept, or the payment could never be checked.
     */
    it('records the reference the charge gives', async () => {
      gateway.charge.mockResolvedValue('cp_2');

      await service.pay('u1', 'b1', mobile);

      expect(payments.recordInitialization).toHaveBeenLastCalledWith('a1', {
        providerReference: 'cp_2',
        authorizationUrl: null,
      });
    });

    it('charges nobody twice: a payer who asks again is told the prompt was sent', async () => {
      payments.startAttempt.mockResolvedValue({
        ...attempt,
        method: 'MOBILE_MONEY',
        created: false,
      });

      await expect(service.pay('u1', 'b1', mobile)).resolves.toEqual({
        action: 'CONFIRM_ON_PHONE',
        authorizationUrl: null,
      });
      expect(gateway.initialize).not.toHaveBeenCalled();
      expect(gateway.charge).not.toHaveBeenCalled();
    });

    it('ends the attempt, so the payer can try another number, when the provider refuses the charge', async () => {
      const refusal = new UnprocessableEntityException();
      gateway.charge.mockRejectedValue(refusal);

      const error = await service.pay('u1', 'b1', mobile).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(UnprocessableEntityException);
      expect((error as UnprocessableEntityException).getResponse()).toMatchObject({
        data: { code: 'PHONE_REFUSED' },
      });
      expect(payments.failAttempt).toHaveBeenCalledWith('a1', expect.any(String));
    });

    it('leaves the attempt under way when the outcome of the charge is unknown: the payer may have been asked, and may pay', async () => {
      const unknown = new BadGatewayException();
      gateway.charge.mockRejectedValue(unknown);

      await expect(service.pay('u1', 'b1', mobile)).rejects.toBe(unknown);
      expect(payments.failAttempt).not.toHaveBeenCalled();
    });

    it('ends the attempt when the payment could not even be started', async () => {
      const failure = new BadGatewayException();
      gateway.initialize.mockRejectedValue(failure);

      await expect(service.pay('u1', 'b1', mobile)).rejects.toBe(failure);
      expect(payments.failAttempt).toHaveBeenCalledWith('a1', expect.any(String));
      expect(gateway.charge).not.toHaveBeenCalled();
    });
  });

  it.each([
    ['a card while a mobile-money payment is under way', card, 'MOBILE_MONEY'],
    ['mobile money while a card payment is under way', mobile, 'CARD'],
  ] as const)('refuses %s: two payments must not run at once', async (_name, choice, running) => {
    payments.startAttempt.mockResolvedValue({ ...attempt, method: running, created: false });

    await expect(service.pay('u1', 'b1', choice)).rejects.toThrow(ConflictException);
    expect(gateway.initialize).not.toHaveBeenCalled();
    expect(gateway.charge).not.toHaveBeenCalled();
  });

  it('refuses a booking that is already paid', async () => {
    payments.startAttempt.mockResolvedValue(null);

    await expect(service.pay('u1', 'b1', card)).rejects.toThrow(ConflictException);
  });

  it.each(['CONFIRMING', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'FAILED'])(
    'refuses a %s booking, and starts nothing',
    async (status) => {
      bookings.get.mockResolvedValue({ ...booking, status });

      await expect(service.pay('u1', 'b1', card)).rejects.toThrow(ConflictException);
      expect(payments.startAttempt).not.toHaveBeenCalled();
    },
  );

  it('refuses a booking whose offer is about to expire: the supplier would refuse the order after the payer paid', async () => {
    bookings.get.mockResolvedValue({ ...booking, expiresAt: new Date(Date.now() + 5 * 60_000) });

    await expect(service.pay('u1', 'b1', card)).rejects.toThrow(ConflictException);
    expect(payments.startAttempt).not.toHaveBeenCalled();
  });

  it("does not reveal someone else's booking: it is a 404 from the booking service", async () => {
    bookings.get.mockRejectedValue(new NotFoundException());

    await expect(service.pay('u2', 'b1', card)).rejects.toThrow(NotFoundException);
    expect(payments.startAttempt).not.toHaveBeenCalled();
  });

  it('ends the attempt, so the payer can try again, when the gateway fails to start a card payment', async () => {
    const failure = new BadGatewayException();
    gateway.initialize.mockRejectedValue(failure);

    await expect(service.pay('u1', 'b1', card)).rejects.toBe(failure);
    expect(payments.failAttempt).toHaveBeenCalledWith('a1', expect.any(String));
    expect(payments.recordInitialization).not.toHaveBeenCalled();
  });

  it('starts nothing for a payer who no longer exists', async () => {
    users.findById.mockResolvedValue(null);

    await expect(service.pay('u1', 'b1', card)).rejects.toThrow(NotFoundException);
    expect(payments.startAttempt).not.toHaveBeenCalled();
  });
});
