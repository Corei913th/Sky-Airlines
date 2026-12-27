import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { hashToken } from '@/infrastructure/security/opaque-token';
import { User } from '@/modules/users/domain/entities/user.entity';
import type { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import type { AccountRepository } from '../../domain/repositories/account.repository';
import type { SessionRepository } from '../../domain/repositories/session.repository';
import { AccountService } from '../services/account.service';

describe('AccountService', () => {
  const dto = { currentPassword: 'old-password', newPassword: 'new-password' };
  let users: jest.Mocked<UserRepository>;
  let accounts: jest.Mocked<AccountRepository>;
  let sessions: jest.Mocked<SessionRepository>;
  let hashing: jest.Mocked<HashingService>;
  let service: AccountService;

  beforeEach(() => {
    users = { findById: jest.fn(), save: jest.fn() } as unknown as jest.Mocked<UserRepository>;
    accounts = {
      isActive: jest.fn(),
      getPasswordHash: jest.fn().mockResolvedValue('old-hash'),
      setPasswordHash: jest.fn(),
    };
    sessions = { revokeOthers: jest.fn() } as unknown as jest.Mocked<SessionRepository>;
    hashing = {
      hash: jest.fn((plain: string) => Promise.resolve(`hashed:${plain}`)),
      compare: jest.fn().mockResolvedValue(true),
    };
    service = new AccountService(users, accounts, sessions, hashing);
  });

  it('renames the user', async () => {
    const user = User.create({ email: 'ada@example.com', firstName: 'Ada', lastName: 'L' });
    users.findById.mockResolvedValue(user);

    await service.updateProfile('u1', { firstName: 'Marie' });

    expect(users.save).toHaveBeenCalledWith(
      expect.objectContaining({ firstName: 'Marie', lastName: 'L' }),
    );
  });

  it('replaces the hash and closes the other sessions, keeping the caller one', async () => {
    await service.changePassword('u1', dto, 'refresh-token');

    expect(accounts.setPasswordHash).toHaveBeenCalledWith('u1', 'hashed:new-password');
    expect(sessions.revokeOthers).toHaveBeenCalledWith('u1', hashToken('refresh-token'));
  });

  it('answers 401 WRONG_PASSWORD and changes nothing when the current password is wrong', async () => {
    hashing.compare.mockResolvedValue(false);

    const error = await service.changePassword('u1', dto, undefined).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).getResponse()).toMatchObject({
      data: { code: 'WRONG_PASSWORD' },
    });
    expect(accounts.setPasswordHash).not.toHaveBeenCalled();
    expect(sessions.revokeOthers).not.toHaveBeenCalled();
  });

  it('answers 409 NO_PASSWORD when the account has no password yet', async () => {
    accounts.getPasswordHash.mockResolvedValue(null);

    await expect(service.changePassword('u1', dto, undefined)).rejects.toThrow(ConflictException);
  });
});
