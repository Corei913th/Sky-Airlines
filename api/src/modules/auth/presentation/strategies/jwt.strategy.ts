import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { UserRole } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ENV } from '@/config/env';
import type { AuthUser } from '@/modules/shared/decorators/current-user.decorator';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: ENV.JWT_SECRET,
      algorithms: ['HS256'],
    });
  }

  validate(payload: { sub: string; role: UserRole }): AuthUser {
    return { id: payload.sub, role: payload.role };
  }
}
