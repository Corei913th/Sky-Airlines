import { ERROR_CODE } from '@sky-airlines/contracts';
import { BadRequestException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { generateToken, hashToken } from '@/infrastructure/security/opaque-token';
import { User } from '@/modules/users/domain/entities/user.entity';
import { PasswordLinkRepository } from '../../domain/repositories/password-link.repository';
import { PasswordLinkRequested } from '../../domain/events/password-link-requested.event';

const LINK_TTL_MS = 60 * 60 * 1000;
const MAX_PENDING_LINKS = 3;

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

    const expiresAt = new Date(Date.now() + LINK_TTL_MS);
    const issued = await this.links.issue(
      normalized,
      names,
      hashToken(token),
      expiresAt,
      MAX_PENDING_LINKS,
    );
    if (issued) {
      this.events.emit(PasswordLinkRequested.name, new PasswordLinkRequested(normalized, token));
    }
  }

  async complete(token: string, password: string): Promise<void> {
    const done = await this.links.complete(hashToken(token), await this.hashing.hash(password));
    if (!done)
      throw new BadRequestException({
        message: 'Invalid or expired link',
        data: { code: ERROR_CODE.INVALID_LINK },
      });
  }

  purge(): Promise<void> {
    return this.links.purge();
  }
}
