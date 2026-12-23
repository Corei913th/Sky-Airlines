import { ERROR_CODE } from '@sky-airlines/contracts';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { loginSchema } from '@sky-airlines/contracts';
import type { User } from '@/modules/users/domain/entities/user.entity';
import { AuthService } from '../../application/services/auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({ usernameField: 'email' });
  }

  // Passport reads the body before any Zod pipe, so it's validated here instead.
  async validate(email: unknown, password: unknown): Promise<User> {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      throw new UnauthorizedException({
        message: 'Invalid email or password',
        data: { code: ERROR_CODE.INVALID_CREDENTIALS },
      });
    }
    return this.authService.validateCredentials(parsed.data.email, parsed.data.password);
  }
}
