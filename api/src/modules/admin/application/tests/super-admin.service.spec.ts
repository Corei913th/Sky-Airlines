import { Test } from '@nestjs/testing';
import { ENV } from '@/config/env';
import { LoggerService } from '@/infrastructure/logger/logger';
import { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { AdminUserRepository } from '../../domain/repositories/admin-user.repository';
import { SuperAdminService } from '../services/super-admin.service';

describe('SuperAdminService', () => {
  const users = { passwordHashOf: jest.fn(), installSuperAdmin: jest.fn() };
  const hashing = { hash: jest.fn(), compare: jest.fn() };
  const logger = { error: jest.fn(), warn: jest.fn() };
  let service: SuperAdminService;

  const configure = (email: string, password: string) =>
    Object.assign(ENV, { SUPER_ADMIN_EMAIL: email, SUPER_ADMIN_PASSWORD: password });

  beforeEach(async () => {
    jest.resetAllMocks();
    users.installSuperAdmin.mockResolvedValue(true);
    hashing.hash.mockResolvedValue('new-hash');
    const module = await Test.createTestingModule({
      providers: [
        SuperAdminService,
        { provide: AdminUserRepository, useValue: users },
        { provide: HashingService, useValue: hashing },
        { provide: LoggerService, useValue: logger },
      ],
    }).compile();
    service = module.get(SuperAdminService);
  });

  afterAll(() => configure('', ''));

  /**
   * The server has only one of the two settings, or neither.
   * Objective: no account is touched, so a forgotten line locks nobody out.
   */
  it('does nothing without both settings', async () => {
    for (const [email, password] of [
      ['', ''],
      ['boss@example.com', ''],
      ['', 'Root-passw0rd!'],
    ]) {
      configure(email, password);
      await service.onApplicationBootstrap();
    }
    expect(users.installSuperAdmin).not.toHaveBeenCalled();
  });

  /**
   * The server restarts with the same password.
   * Objective: the password is not rewritten, so the super admin stays signed in.
   */
  it('keeps an unchanged password', async () => {
    configure(' Boss@Example.com ', 'Root-passw0rd!');
    users.passwordHashOf.mockResolvedValue('old-hash');
    hashing.compare.mockResolvedValue(true);
    await service.onApplicationBootstrap();
    expect(users.installSuperAdmin).toHaveBeenCalledWith('boss@example.com', null);
  });

  /**
   * A weak password, then an address that belongs to a customer.
   * Objective: both are reported, and the logs never carry the password.
   */
  it('reports a refused setting without leaking it', async () => {
    configure('boss@example.com', 'short');
    await service.onApplicationBootstrap();
    configure('boss@example.com', 'Root-passw0rd!');
    users.installSuperAdmin.mockResolvedValue(false);
    await service.onApplicationBootstrap();
    expect(logger.error).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(logger.error.mock.calls)).not.toMatch(/short|Root-passw0rd/);
  });
});
