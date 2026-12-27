import {
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  BookingStatus,
  MIN_OFFER_LIFE_MS,
  PAYMENT_ERROR,
  PayAction,
  type PayDto,
  PaymentMethod,
} from '@sky-airlines/contracts';
import { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import { BookingService } from '../../bookings/application/booking.service';
import type { Booking } from '../../bookings/domain/booking';
import type { PayStarted, StartedAttempt } from '../domain/payment-attempt';
import { PaymentGateway } from '../domain/payment-gateway';
import type {
  GatewayPayment,
  MobileMoneyPayer,
  StartedGatewayPayment,
} from '../domain/payment-gateway';
import { PaymentRepository } from '../domain/payment.repository';
import { assertWithinLimit } from './assert-within-limit';

@Injectable()
export class PaymentService {
  constructor(
    private readonly bookings: BookingService,
    private readonly users: UserRepository,
    private readonly payments: PaymentRepository,
    private readonly gateway: PaymentGateway,
  ) {}

  async pay(userId: string, bookingId: string, choice: PayDto): Promise<PayStarted> {
    const booking = await this.bookings.get(userId, bookingId);
    assertPayable(booking);
    assertWithinLimit(booking.total, choice.method);
    const payer = await this.users.findById(userId);
    if (!payer) throw new NotFoundException('User not found');

    const attempt = await this.payments.startAttempt(booking.id, booking.total, choice.method);
    if (!attempt) throw conflict('This booking is already paid', PAYMENT_ERROR.ALREADY_PAID);
    if (!attempt.created) return underWay(attempt, choice);

    // Nothing has been asked of the payer until the payment is started, so a failure up to here ends the attempt.
    const payment = {
      reference: attempt.reference,
      bookingId: booking.id,
      amount: booking.total,
      email: payer.email,
      name: [payer.firstName, payer.lastName].filter(Boolean).join(' ') || undefined,
      method: choice.method,
    };
    let started: GatewayPayment;
    try {
      started = await this.gateway.initialize(payment);
      await this.payments.recordInitialization(attempt.id, started);
    } catch (error) {
      await this.payments.failAttempt(attempt.id, 'The gateway did not start the payment');
      throw error;
    }

    if (choice.method === PaymentMethod.CARD) {
      return { action: PayAction.REDIRECT, authorizationUrl: started.authorizationUrl };
    }

    await this.charge(attempt.id, choice, {
      ...payment,
      providerReference: started.providerReference,
    });
    return { action: PayAction.CONFIRM_ON_PHONE, authorizationUrl: null };
  }

  private async charge(
    attemptId: string,
    payer: MobileMoneyPayer,
    payment: StartedGatewayPayment,
  ): Promise<void> {
    try {
      const providerReference = await this.gateway.charge(payment, payer);
      if (providerReference !== payment.providerReference) {
        await this.payments.recordInitialization(attemptId, {
          providerReference,
          authorizationUrl: null,
        });
      }
    } catch (error) {
      // Only a refusal ends the attempt. After any other failure the payer may have been asked, and may pay: the attempt stays under
      // way, so that the reconciliation sees the payment.
      const refused = error instanceof UnprocessableEntityException;
      if (!refused && !(error instanceof ServiceUnavailableException)) throw error;
      await this.payments.failAttempt(attemptId, 'The gateway refused the charge');
      if (!refused || refusesAmount(error)) throw error;
      throw new UnprocessableEntityException({
        message: 'The payment provider refused this number',
        data: { code: PAYMENT_ERROR.PHONE_REFUSED },
      });
    }
  }
}

function refusesAmount(error: UnprocessableEntityException): boolean {
  const { data } = error.getResponse() as { data?: { fields?: string[] } };
  return data?.fields?.includes('amount') === true;
}

// The same payer asking again, or a double click, gets the same answer and starts nothing.
function underWay(attempt: StartedAttempt, choice: PayDto): PayStarted {
  if (attempt.method !== choice.method) {
    throw conflict(
      'A payment by another method is under way: wait for it to end, or check it',
      PAYMENT_ERROR.OTHER_METHOD_UNDER_WAY,
    );
  }
  if (attempt.method === PaymentMethod.MOBILE_MONEY) {
    return { action: PayAction.CONFIRM_ON_PHONE, authorizationUrl: null };
  }
  if (attempt.authorizationUrl) {
    return { action: PayAction.REDIRECT, authorizationUrl: attempt.authorizationUrl };
  }
  throw conflict(
    'A payment is being started, try again in a moment',
    PAYMENT_ERROR.PAYMENT_STARTING,
  );
}

function conflict(message: string, code: string): ConflictException {
  return new ConflictException({ message, data: { code } });
}

function assertPayable(booking: Booking): void {
  if (booking.status !== BookingStatus.PENDING) {
    throw conflict('Only a pending booking can be paid', PAYMENT_ERROR.NOT_PENDING);
  }
  if (booking.expiresAt && booking.expiresAt.getTime() - Date.now() < MIN_OFFER_LIFE_MS) {
    throw conflict(
      'The offer is about to expire: search and book again',
      PAYMENT_ERROR.OFFER_EXPIRING,
    );
  }
}
