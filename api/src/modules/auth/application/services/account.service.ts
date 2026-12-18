import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { hashToken } from '@/infrastructure/security/opaque-token';
import { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import { AccountRepository } from '../../domain/repositories/account.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import type { ChangePasswordDto, UpdateProfileDto } from '../../presentation/dto/auth.schema';

@Injectable()
export class AccountService {
  constructor(
    private readonly users: UserRepository,
    private readonly accounts: AccountRepository,
    private readonly sessions: SessionRepository,
    private readonly hashing: HashingService,
  ) {}

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<void> {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    user.updateProfile(dto.firstName, dto.lastName);
    await this.users.save(user);
  }

  // The session of the device that asks stays open; every other one is closed.
  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    refreshToken: string | undefined,
  ): Promise<void> {
    const hash = await this.accounts.getPasswordHash(userId);
    if (!hash) {
      throw new ConflictException({ message: 'No password set', data: { code: 'NO_PASSWORD' } });
    }
    if (!(await this.hashing.compare(dto.currentPassword, hash))) {
      throw new UnauthorizedException({
        message: 'Invalid password',
        data: { code: 'WRONG_PASSWORD' },
      });
    }

    await this.accounts.setPasswordHash(userId, await this.hashing.hash(dto.newPassword));
    await this.sessions.revokeOthers(userId, refreshToken && hashToken(refreshToken));
  }
}
