import { loginSchema, setPasswordSchema } from '@sky-airlines/contracts';
import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { ENV } from '@/config/env';
import { LoggerService } from '@/infrastructure/logger/logger';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { User } from '@/modules/users/domain/entities/user.entity';
import { AdminUserRepository } from '../../domain/repositories/admin-user.repository';

const strong = (password: string) => setPasswordSchema.shape.password.safeParse(password).success;

/** Keeps the account named by `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` in place. */
@Injectable()
export class SuperAdminService implements OnApplicationBootstrap {
  constructor(
    private readonly users: AdminUserRepository,
    private readonly hashing: HashingService,
    private readonly logger: LoggerService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const email = User.normalizeEmail(ENV.SUPER_ADMIN_EMAIL);
    const password = ENV.SUPER_ADMIN_PASSWORD;
    // Without both, no account is touched: nobody gets locked out by a missing setting.
    if (!email || !password) {
      this.logger.warn(
        'SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are not both set: no super admin',
      );
      return;
    }
    if (!loginSchema.shape.email.safeParse(email).success || !strong(password)) {
      this.logger.error('SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD is invalid: nothing changed');
      return;
    }

    const current = await this.users.passwordHashOf(email);
    const unchanged = !!current && (await this.hashing.compare(password, current));
    const hash = unchanged ? null : await this.hashing.hash(password);
    if (!(await this.users.installSuperAdmin(email, hash))) {
      this.logger.error('SUPER_ADMIN_EMAIL belongs to a customer with bookings: use another one');
    }
  }
}
