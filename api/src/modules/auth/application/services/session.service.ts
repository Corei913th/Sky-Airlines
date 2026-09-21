import { createHash, randomBytes } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ENV } from '@/config/env';
import type { User } from '@/modules/users/domain/entities/user.entity';
import { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';

/** Access token (JWT, returned in the body) and refresh token (opaque, set as an httpOnly cookie). */
export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

const toSha256 = (value: string): string => createHash('sha256').update(value).digest('hex');
const newRefreshToken = (): string => randomBytes(32).toString('base64url');
const newExpiry = (): Date => new Date(Date.now() + ENV.REFRESH_TOKEN_TTL * 1000);

@Injectable()
export class SessionService {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly users: UserRepository,
    private readonly jwt: JwtService,
  ) {}

  async open(user: User, client: { userAgent?: string; ipAddress?: string }): Promise<Tokens> {
    const refreshToken = newRefreshToken();
    await this.sessions.create({
      userId: user.id,
      tokenHash: toSha256(refreshToken),
      expiresAt: newExpiry(),
      ...client,
    });
    return { accessToken: await this.sign(user), refreshToken };
  }

  // Only the SHA-256 of the refresh token is stored; each use replaces it (rotation).
  async refresh(token: string): Promise<Tokens> {
    const session = await this.sessions.findByTokenHash(toSha256(token));
    const usable = session && !session.isRevoked && session.expiresAt > new Date();
    const user = usable ? await this.users.findById(session.userId) : null;
    if (!session || !user) throw new UnauthorizedException('Invalid refresh token');

    const refreshToken = newRefreshToken();
    await this.sessions.rotate(session.id, toSha256(refreshToken), newExpiry());
    return { accessToken: await this.sign(user), refreshToken };
  }

  close(token: string): Promise<void> {
    return this.sessions.revoke(toSha256(token));
  }

  private sign(user: User): Promise<string> {
    return this.jwt.signAsync({ sub: user.id, role: user.role });
  }
}
