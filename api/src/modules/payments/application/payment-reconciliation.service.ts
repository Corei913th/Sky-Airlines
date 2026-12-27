import { Injectable } from '@nestjs/common';
import { LoggerService } from '@/infrastructure/logger/logger';
import { PaymentGateway } from '../domain/payment-gateway';
import { PaymentSettlementRepository } from '../domain/payment-settlement.repository';
import { PaymentEventService } from './payment-event.service';

// Webhooks are retried by the provider: an attempt younger than this is left to its own webhook.
const STALE_AFTER_MS = 2 * 60_000;
// A payer has had time to act by then: a payment the provider still does not know was never made.
const FORGOTTEN_AFTER_MS = 60 * 60_000;
// A run is bounded, so that a provider outage or a pile of abandoned checkouts cannot make it long.
const BATCH_SIZE = 25;

/** A webhook can be lost (server down, wrong URL): asking the provider about the attempts still under way settles them all the same. */
@Injectable()
export class PaymentReconciliationService {
  constructor(
    private readonly settlements: PaymentSettlementRepository,
    private readonly gateway: PaymentGateway,
    private readonly paymentEvents: PaymentEventService,
    private readonly logger: LoggerService,
  ) {}

  async reconcile(): Promise<void> {
    const staleBefore = new Date(Date.now() - STALE_AFTER_MS);
    await this.settlements.failUnstarted(staleBefore);
    const references = await this.settlements.findStaleProviderReferences(staleBefore, BATCH_SIZE);

    for (const reference of references) {
      try {
        const event = await this.gateway.retrieve(reference);
        if (event) await this.paymentEvents.handle(event);
        else {
          this.logger.warn('The provider does not know a payment we started', { reference });
          const before = new Date(Date.now() - FORGOTTEN_AFTER_MS);
          await this.settlements.failForgotten(reference, before);
        }
      } catch (error) {
        this.logger.warn('A payment could not be checked with the provider', {
          reference,
          cause: error instanceof Error ? error.message : String(error),
        });
      }
    }
  }
}
