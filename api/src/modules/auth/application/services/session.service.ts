import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ENV } from '@/config/env';
import { generateToken, hashToken } from '@/infrastructure/security/opaque-token';
import type { User } from '@/modules/users/domain/entities/user.entity';
import { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import type { Tokens } from '../tokens';

const newExpiry = (): Date => new Date(Date.now() + ENV.REFRESH_TOKEN_TTL * 1000);

@Injectable()
export class SessionService {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly users: UserRepository,
    private readonly jwt: JwtService,
  ) {}

  async open(user: User, client: { userAgent?: string; ipAddress?: string }): Promise<Tokens> {
    const refreshToken = generateToken();
    await this.sessions.create({
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: newExpiry(),
      ...client,
    });
    return { accessToken: await this.sign(user), refreshToken };
  }

  // Only the SHA-256 of the refresh token is stored; each use replaces it (rotation).
  async refresh(token: string): Promise<Tokens> {
    const usedHash = hashToken(token);
    const session = await this.sessions.findByTokenHash(usedHash);
    const usable = session && !session.isRevoked && session.expiresAt > new Date();
    const user = usable ? await this.users.findById(session.userId) : null;
    if (!session || !user) throw new UnauthorizedException('Invalid refresh token');

    const refreshToken = generateToken();
    const next = hashToken(refreshToken);
    if (!(await this.sessions.rotate(session.id, usedHash, next, newExpiry()))) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return { accessToken: await this.sign(user), refreshToken };
  }

  close(token: string): Promise<void> {
    return this.sessions.revoke(hashToken(token));
  }

  private sign(user: User): Promise<string> {
    return this.jwt.signAsync({ sub: user.id, role: user.role });
  }
}
