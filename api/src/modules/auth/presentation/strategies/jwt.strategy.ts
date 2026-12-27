import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { UserRole } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ENV } from '@/config/env';
import type { AuthUser } from '@/modules/shared/auth-user';
import { AccountRepository } from '../../domain/repositories/account.repository';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly accounts: AccountRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: ENV.JWT_SECRET,
      algorithms: ['HS256'],
    });
  }

  // One indexed read per request, so that closing an account takes effect at once and not when its token ends.
  async validate(payload: { sub: string; role: UserRole }): Promise<AuthUser> {
    if (!(await this.accounts.isActive(payload.sub))) throw new UnauthorizedException();
    return { id: payload.sub, role: payload.role };
  }
}
