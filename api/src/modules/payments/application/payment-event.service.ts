import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { LoggerService } from '@/infrastructure/logger/logger';
import type { AttemptToSettle } from '../domain/payment-attempt';
import { PaymentSucceeded } from '../domain/events/payment-succeeded.event';
import type { GatewayEvent } from '../domain/payment-gateway';
import { PaymentSettlementRepository } from '../domain/payment-settlement.repository';

/** What is done with an event about a payment, whether the provider pushed it (webhook) or we asked for it (reconciliation). */
@Injectable()
export class PaymentEventService {
  constructor(
    private readonly settlements: PaymentSettlementRepository,
    private readonly events: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  async handle(event: GatewayEvent): Promise<void> {
    if (event.references.length === 0) return;

    const attempt = await this.settlements.findAttempt(event.references);
    if (!attempt) {
      this.logger.warn('Event for an unknown payment', {
        type: event.type,
        references: event.references,
      });
      return;
    }

    const outcome = await this.settlements.apply(this.checked(event, attempt), attempt);
    if (outcome === 'succeeded') {
      this.events.emit(PaymentSucceeded.name, new PaymentSucceeded(attempt.bookingId));
    }
    if (outcome === 'paid_twice') {
      this.logger.error('A booking was paid twice: refund this payment by hand', undefined, {
        bookingId: attempt.bookingId,
        references: event.references,
        amount: attempt.amount,
      });
    }
  }

  // A success that does not cover the price is not one: the booking would be confirmed for less than it costs.
  private checked(event: GatewayEvent, attempt: AttemptToSettle): GatewayEvent {
    const covers =
      event.currency === attempt.amount.currency &&
      Number(event.amount) >= Number(attempt.amount.amount);
    if (event.outcome !== 'succeeded' || covers) return event;

    this.logger.error('A payment does not cover the booking price', undefined, {
      references: event.references,
      paid: event.amount,
      currency: event.currency,
      due: attempt.amount,
    });
    return { ...event, outcome: 'ignored' };
  }
}
