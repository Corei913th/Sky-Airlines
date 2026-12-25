import { ERROR_CODE } from '@sky-airlines/contracts';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { User } from '@/modules/users/domain/entities/user.entity';
import { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import { AccountRepository } from '../../domain/repositories/account.repository';

/** One answer for every refused sign-in, so it never says which part was wrong. */
export const invalidCredentials = () =>
  new UnauthorizedException({
    message: 'Invalid email or password',
    data: { code: ERROR_CODE.INVALID_CREDENTIALS },
  });

@Injectable()
export class AuthService {
  // Compared against when the user is unknown, so response time does not reveal existing emails.
  private readonly dummyHash = this.hashing.hash('dummy-password');

  constructor(
    private readonly users: UserRepository,
    private readonly accounts: AccountRepository,
    private readonly hashing: HashingService,
  ) {}

  async validateCredentials(email: string, password: string): Promise<User> {
    const user = await this.users.findByEmail(User.normalizeEmail(email));
    const hash = user && (await this.accounts.getPasswordHash(user.id));
    const matches = await this.hashing.compare(password, hash || (await this.dummyHash));

    if (!user || !hash || !matches) throw invalidCredentials();
    return user;
  }
}
