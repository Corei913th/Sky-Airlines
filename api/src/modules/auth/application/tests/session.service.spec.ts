import { createHash } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { User } from '@/modules/users/domain/entities/user.entity';
import type { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import type { Session } from '../../domain/entities/session.entity';
import type { SessionRepository } from '../../domain/repositories/session.repository';
import { SessionService } from '../services/session.service';

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

describe('SessionService', () => {
  const user = User.create({ email: 'ada@example.com' });
  const live: Session = {
    id: 's1',
    userId: user.id,
    expiresAt: new Date(Date.now() + 3_600_000),
    isRevoked: false,
  };

  let sessions: jest.Mocked<SessionRepository>;
  let users: jest.Mocked<UserRepository>;
  let jwt: jest.Mocked<JwtService>;
  let service: SessionService;

  beforeEach(() => {
    sessions = {
      create: jest.fn(),
      findByTokenHash: jest.fn(),
      rotate: jest.fn().mockResolvedValue(true),
      revoke: jest.fn(),
      revokeOthers: jest.fn(),
    };
    users = { findById: jest.fn() } as unknown as jest.Mocked<UserRepository>;
    jwt = {
      signAsync: jest.fn().mockResolvedValue('access-jwt'),
    } as unknown as jest.Mocked<JwtService>;
    service = new SessionService(sessions, users, jwt);
  });

  describe('open', () => {
    it('stores only the hash of the refresh token and returns both tokens', async () => {
      const tokens = await service.open(user, { ipAddress: '1.2.3.4' });

      expect(tokens.accessToken).toBe('access-jwt');
      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: user.id, role: user.role });
      expect(sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: user.id,
          tokenHash: sha256(tokens.refreshToken),
          ipAddress: '1.2.3.4',
        }),
      );
      expect(sessions.create.mock.calls[0][0].expiresAt.getTime()).toBeGreaterThan(Date.now());
    });
  });

  describe('refresh', () => {
    it('rotates the refresh token and issues a new access token', async () => {
      sessions.findByTokenHash.mockResolvedValue(live);
      users.findById.mockResolvedValue(user);

      const tokens = await service.refresh('old-token');

      expect(sessions.findByTokenHash).toHaveBeenCalledWith(sha256('old-token'));
      expect(tokens.refreshToken).not.toBe('old-token');
      expect(sessions.rotate).toHaveBeenCalledWith(
        's1',
        sha256('old-token'),
        sha256(tokens.refreshToken),
        expect.any(Date),
      );
    });

    it.each<[string, Session | null]>([
      ['an unknown token', null],
      ['a revoked session', { ...live, isRevoked: true }],
      ['an expired session', { ...live, expiresAt: new Date(Date.now() - 1) }],
    ])('rejects %s', async (_case, session) => {
      sessions.findByTokenHash.mockResolvedValue(session);
      users.findById.mockResolvedValue(user);

      await expect(service.refresh('token')).rejects.toThrow(UnauthorizedException);
      expect(sessions.rotate).not.toHaveBeenCalled();
    });

    it('rejects when the user no longer exists', async () => {
      sessions.findByTokenHash.mockResolvedValue(live);
      users.findById.mockResolvedValue(null);

      await expect(service.refresh('token')).rejects.toThrow(UnauthorizedException);
      expect(sessions.rotate).not.toHaveBeenCalled();
    });
  });

  /**
   * Another request spends the token between the read and the write.
   * Objective: the loser gets no access token.
   */
  it('refuses a token spent in the meantime', async () => {
    sessions.findByTokenHash.mockResolvedValue(live);
    users.findById.mockResolvedValue(user);
    sessions.rotate.mockResolvedValue(false);

    await expect(service.refresh('token')).rejects.toThrow(UnauthorizedException);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  describe('close', () => {
    it('revokes the session by token hash', async () => {
      await service.close('token');

      expect(sessions.revoke).toHaveBeenCalledWith(sha256('token'));
    });
  });
});
