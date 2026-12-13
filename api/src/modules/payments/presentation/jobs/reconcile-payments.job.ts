import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PaymentReconciliationService } from '../../application/payment-reconciliation.service';

@Injectable()
export class ReconcilePaymentsJob {
  private running = false;

  constructor(private readonly reconciliation: PaymentReconciliationService) {}

  // The provider can take 30 seconds per answer: a run that is still going is not started twice.
  @Cron(CronExpression.EVERY_5_MINUTES)
  async reconcile(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      await this.reconciliation.reconcile();
    } finally {
      this.running = false;
    }
  }
}
