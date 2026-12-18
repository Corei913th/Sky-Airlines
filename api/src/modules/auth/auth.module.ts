import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { ENV } from '@/config/env';
import { UsersModule } from '../users/users.module';
import { AuthService } from './application/services/auth.service';
import { PasswordLinkService } from './application/services/password-link.service';
import { AccountService } from './application/services/account.service';
import { SessionService } from './application/services/session.service';
import { AccountRepository } from './domain/repositories/account.repository';
import { PasswordLinkRepository } from './domain/repositories/password-link.repository';
import { SessionRepository } from './domain/repositories/session.repository';
import { PrismaAccountRepository } from './infrastructure/persistence/prisma/prisma-account.repository';
import { PrismaPasswordLinkRepository } from './infrastructure/persistence/prisma/prisma-password-link.repository';
import { PrismaSessionRepository } from './infrastructure/persistence/prisma/prisma-session.repository';
import { AuthController } from './presentation/controllers/auth.controller';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';
import { RolesGuard } from './presentation/guards/roles.guard';
import { PurgeStaleLinksJob } from './presentation/jobs/purge-stale-links.job';
import { SendPasswordLinkMailListener } from './presentation/listeners/send-password-link-mail.listener';
import { JwtStrategy } from './presentation/strategies/jwt.strategy';
import { LocalStrategy } from './presentation/strategies/local.strategy';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({
      secret: ENV.JWT_SECRET,
      signOptions: {
        algorithm: 'HS256',
        expiresIn: ENV.JWT_EXPIRATION as JwtSignOptions['expiresIn'],
      },
    }),
    ThrottlerModule.forRoot([{ ttl: ENV.THROTTLE_TTL, limit: ENV.THROTTLE_LIMIT }]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordLinkService,
    SessionService,
    AccountService,
    SendPasswordLinkMailListener,
    PurgeStaleLinksJob,
    LocalStrategy,
    JwtStrategy,
    { provide: AccountRepository, useClass: PrismaAccountRepository },
    { provide: PasswordLinkRepository, useClass: PrismaPasswordLinkRepository },
    { provide: SessionRepository, useClass: PrismaSessionRepository },
    // Global, in this order: authenticate first, then check roles.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
