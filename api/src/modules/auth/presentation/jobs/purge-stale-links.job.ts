import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PasswordLinkService } from '../../application/services/password-link.service';

@Injectable()
export class PurgeStaleLinksJob {
  constructor(private readonly links: PasswordLinkService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  purge(): Promise<void> {
    return this.links.purge();
  }
}
