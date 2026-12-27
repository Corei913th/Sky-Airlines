import { UnauthorizedException } from '@nestjs/common';
import type { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { User } from '@/modules/users/domain/entities/user.entity';
import type { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import type { AccountRepository } from '../../domain/repositories/account.repository';
import { AuthService } from '../services/auth.service';

describe('AuthService.validateCredentials', () => {
  const user = User.create({ email: 'ada@example.com' });
  let users: jest.Mocked<UserRepository>;
  let accounts: jest.Mocked<AccountRepository>;
  let hashing: jest.Mocked<HashingService>;
  let service: AuthService;

  beforeEach(() => {
    users = { findByEmail: jest.fn() } as unknown as jest.Mocked<UserRepository>;
    accounts = { isActive: jest.fn(), getPasswordHash: jest.fn(), setPasswordHash: jest.fn() };
    // The fake hash embeds its input, so tests can tell which value was hashed.
    hashing = {
      hash: jest.fn((plain: string) => Promise.resolve(`hashed:${plain}`)),
      compare: jest.fn(),
    };
    service = new AuthService(users, accounts, hashing);
  });

  it('returns the user when the password matches', async () => {
    users.findByEmail.mockResolvedValue(user);
    accounts.getPasswordHash.mockResolvedValue('stored-hash');
    hashing.compare.mockResolvedValue(true);

    await expect(service.validateCredentials(' Ada@Example.com', 'pw')).resolves.toBe(user);
    expect(users.findByEmail).toHaveBeenCalledWith('ada@example.com');
    expect(hashing.compare).toHaveBeenCalledWith('pw', 'stored-hash');
  });

  it('rejects a wrong password', async () => {
    users.findByEmail.mockResolvedValue(user);
    accounts.getPasswordHash.mockResolvedValue('stored-hash');
    hashing.compare.mockResolvedValue(false);

    await expect(service.validateCredentials(user.email, 'pw')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects an unknown email but still compares against a dummy hash', async () => {
    users.findByEmail.mockResolvedValue(null);
    hashing.compare.mockResolvedValue(false);

    await expect(service.validateCredentials('nobody@example.com', 'pw')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(hashing.compare).toHaveBeenCalledWith('pw', 'hashed:dummy-password');
  });

  it('rejects a user without a local password even if the comparison succeeds', async () => {
    users.findByEmail.mockResolvedValue(user);
    accounts.getPasswordHash.mockResolvedValue(null);
    hashing.compare.mockResolvedValue(true);

    await expect(service.validateCredentials(user.email, 'pw')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
