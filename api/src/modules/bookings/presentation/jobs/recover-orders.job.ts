import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrderRecoveryService } from '../../application/order-recovery.service';

@Injectable()
export class RecoverOrdersJob {
  constructor(private readonly recovery: OrderRecoveryService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async recover(): Promise<void> {
    await this.recovery.recover();
  }
}
