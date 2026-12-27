import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UserRole } from '@sky-airlines/contracts';
import { AccountRepository } from '../../domain/account.repository';
import { SetRoleHandler } from '../commands/set-role.handler';

describe('SetRoleHandler', () => {
  const accounts = { isSuperAdmin: jest.fn(), hasBookings: jest.fn(), setRole: jest.fn() };
  let handler: SetRoleHandler;

  beforeEach(async () => {
    jest.resetAllMocks();
    accounts.isSuperAdmin.mockResolvedValue(true);
    accounts.hasBookings.mockResolvedValue(false);
    accounts.setRole.mockResolvedValue(true);
    const module = await Test.createTestingModule({
      providers: [SetRoleHandler, { provide: AccountRepository, useValue: accounts }],
    }).compile();
    handler = module.get(SetRoleHandler);
  });

  /**
   * The super admin demotes their own account.
   * Objective: nobody can leave the dashboard without a super admin.
   */
  it('refuses to change the author’s own role', async () => {
    await expect(handler.execute('boss', UserRole.CLIENT, 'boss')).rejects.toThrow(
      ForbiddenException,
    );

    expect(accounts.setRole).not.toHaveBeenCalled();
  });

  /**
   * A super admin demoted a minute ago uses a token that still says super admin.
   * Objective: the role is read again, and nothing changes.
   */
  it('refuses an author who is no longer super admin', async () => {
    accounts.isSuperAdmin.mockResolvedValue(false);

    await expect(handler.execute('u1', UserRole.ADMIN, 'fallen')).rejects.toThrow(
      ForbiddenException,
    );

    expect(accounts.setRole).not.toHaveBeenCalled();
  });

  /**
   * A customer who booked is promoted to the team.
   * Objective: an account is a customer's or the team's, never both.
   */
  it('keeps a customer with bookings out of the team', async () => {
    accounts.hasBookings.mockResolvedValue(true);

    await expect(handler.execute('u1', UserRole.ADMIN, 'boss')).rejects.toThrow(ConflictException);

    expect(accounts.setRole).not.toHaveBeenCalled();
  });

  /**
   * An account with bookings loses the team role.
   * Objective: the rule against customers never blocks taking a role away.
   */
  it('always lets a team role be taken away', async () => {
    accounts.hasBookings.mockResolvedValue(true);

    await handler.execute('u1', UserRole.CLIENT, 'boss');

    expect(accounts.setRole).toHaveBeenCalledWith('u1', UserRole.CLIENT, 'boss');
  });

  /**
   * The role of a missing or closed account is changed.
   * Objective: the admin is told nothing happened.
   */
  it('answers not found when nothing changed', async () => {
    accounts.setRole.mockResolvedValue(false);

    await expect(handler.execute('ghost', UserRole.ADMIN, 'boss')).rejects.toThrow(
      NotFoundException,
    );
  });
});
