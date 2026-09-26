import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import type { User } from '@/modules/users/domain/entities/user.entity';
import { AuthService } from '../../application/services/auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({ usernameField: 'email' });
  }

  // Passport reads the body before any Zod pipe, so values may not be strings (e.g. JSON objects).
  async validate(email: unknown, password: unknown): Promise<User> {
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.authService.validateCredentials(email, password);
  }
}
