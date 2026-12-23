import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrderRecoveryService } from '../../application/order-recovery.service';

@Injectable()
export class RecoverOrdersJob {
  private running = false;

  constructor(private readonly recovery: OrderRecoveryService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async recover(): Promise<void> {
    // A slow supplier must not make two runs look up the same bookings.
    if (this.running) return;
    this.running = true;
    try {
      await this.recovery.recover();
    } finally {
      this.running = false;
    }
  }
}
