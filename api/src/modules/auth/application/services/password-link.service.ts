import { BadRequestException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { generateToken, hashToken } from '@/infrastructure/security/opaque-token';
import { User } from '@/modules/users/domain/entities/user.entity';
import { PasswordLinkRepository } from '../../domain/repositories/password-link.repository';
import { PasswordLinkRequested } from '../../domain/events/password-link-requested.event';

const LINK_TTL_MS = 60 * 60 * 1000;

@Injectable()
export class PasswordLinkService {
  constructor(
    private readonly links: PasswordLinkRepository,
    private readonly hashing: HashingService,
    private readonly events: EventEmitter2,
  ) {}

  async request(
    email: string,
    names: { firstName?: string; lastName?: string } = {},
  ): Promise<void> {
    const normalized = User.normalizeEmail(email);
    const token = generateToken();

    await this.links.issue(normalized, names, hashToken(token), new Date(Date.now() + LINK_TTL_MS));
    this.events.emit(PasswordLinkRequested.name, new PasswordLinkRequested(normalized, token));
  }

  async complete(token: string, password: string): Promise<void> {
    const done = await this.links.complete(hashToken(token), await this.hashing.hash(password));
    if (!done) throw new BadRequestException('Invalid or expired link');
  }
}
