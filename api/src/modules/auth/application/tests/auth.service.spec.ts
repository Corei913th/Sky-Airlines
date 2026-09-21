import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { User } from '@/modules/users/domain/entities/user.entity';
import type { UserRepository } from '@/modules/users/domain/repositories/user.repository';
import type { AccountRepository } from '../../domain/repositories/account.repository';
import { AuthService } from '../services/auth.service';

describe('AuthService', () => {
  let users: jest.Mocked<UserRepository>;
  let accounts: jest.Mocked<AccountRepository>;
  let hashing: jest.Mocked<HashingService>;
  let service: AuthService;

  beforeEach(() => {
    users = { findByEmail: jest.fn() } as unknown as jest.Mocked<UserRepository>;
    accounts = {
      getPasswordHash: jest.fn(),
      createWithPassword: jest.fn(),
    };
    // The fake hash embeds its input, so tests can tell which value was hashed.
    hashing = {
      hash: jest.fn((plain: string) => Promise.resolve(`hashed:${plain}`)),
      compare: jest.fn(),
    };
    service = new AuthService(users, accounts, hashing);
  });

  describe('register', () => {
    it('creates an unverified CLIENT with a normalized email and a hashed password', async () => {
      users.findByEmail.mockResolvedValue(null);

      await service.register({ email: ' Ada@Example.com ', password: 'secret-pass-1' });

      const [user, hash] = accounts.createWithPassword.mock.calls[0];
      expect(users.findByEmail).toHaveBeenCalledWith('ada@example.com');
      expect(user.email).toBe('ada@example.com');
      expect(user.role).toBe(UserRole.CLIENT);
      expect(user.emailVerified).toBe(false);
      expect(hash).toBe('hashed:secret-pass-1');
    });

    it('does nothing when the email is already registered', async () => {
      users.findByEmail.mockResolvedValue(User.create({ email: 'ada@example.com' }));

      await service.register({ email: 'ada@example.com', password: 'secret-pass-1' });

      expect(accounts.createWithPassword).not.toHaveBeenCalled();
    });
  });

  describe('validateCredentials', () => {
    const user = User.create({ email: 'ada@example.com' });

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
});
