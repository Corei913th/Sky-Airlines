import { Injectable, UnauthorizedException } from '@nestjs/common';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { User } from '@/modules/users/domain/entities/user.entity';
import { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import { AccountRepository } from '../../domain/repositories/account.repository';
import type { RegisterDto } from '../../presentation/dto/register.schema';

@Injectable()
export class AuthService {
  // Compared against when the user is unknown, so response time does not reveal existing emails.
  private readonly dummyHash = this.hashing.hash('dummy-password');

  constructor(
    private readonly users: UserRepository,
    private readonly accounts: AccountRepository,
    private readonly hashing: HashingService,
  ) {}

  // Same response and same cost whether or not the email exists (no account enumeration).
  async register(dto: RegisterDto): Promise<void> {
    const email = User.normalizeEmail(dto.email);
    const passwordHash = await this.hashing.hash(dto.password);
    if (await this.users.findByEmail(email)) return;

    const user = User.create({ email, firstName: dto.firstName, lastName: dto.lastName });
    await this.accounts.createWithPassword(user, passwordHash);
  }

  async validateCredentials(email: string, password: string): Promise<User> {
    const user = await this.users.findByEmail(User.normalizeEmail(email));
    const hash = user && (await this.accounts.getPasswordHash(user.id));
    const matches = await this.hashing.compare(password, hash || (await this.dummyHash));

    if (!user || !hash || !matches) throw new UnauthorizedException('Invalid email or password');
    return user;
  }
}
