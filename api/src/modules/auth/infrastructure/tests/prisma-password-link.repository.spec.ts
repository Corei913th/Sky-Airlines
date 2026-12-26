import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PrismaPasswordLinkRepository } from '../persistence/prisma/prisma-password-link.repository';

describe('PrismaPasswordLinkRepository', () => {
  const tx = {
    user: { createMany: jest.fn(), update: jest.fn(), deleteMany: jest.fn() },
    authToken: {
      count: jest.fn(),
      create: jest.fn(),
      deleteMany: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      updateMany: jest.fn(),
    },
    passwordCredential: { upsert: jest.fn() },
    userSession: { updateMany: jest.fn() },
  };
  // Both forms of $transaction: an interactive callback, or an array of already-built queries.
  const prisma = {
    ...tx,
    $transaction: (work: ((client: typeof tx) => unknown) | Promise<unknown>[]) =>
      typeof work === 'function' ? work(tx) : Promise.all(work),
  } as unknown as PrismaService;
  const repository = new PrismaPasswordLinkRepository(prisma);
  const future = new Date(Date.now() + 60_000);

  beforeEach(() => jest.clearAllMocks());

  describe('issue', () => {
    beforeEach(() => tx.user.update.mockResolvedValue({ id: 'u1' }));

    it('creates the user only if absent, then stores the link', async () => {
      tx.authToken.count.mockResolvedValue(0);

      await expect(
        repository.issue('ada@example.com', { firstName: 'Ada' }, 'hash', future, 3),
      ).resolves.toBe(true);

      expect(tx.user.createMany).toHaveBeenCalledWith({
        data: [{ email: 'ada@example.com', firstName: 'Ada' }],
        skipDuplicates: true,
      });
      expect(tx.authToken.create).toHaveBeenCalledWith({
        data: { userId: 'u1', token: 'hash', type: 'PASSWORD_RESET', expiresAt: future },
      });
    });

    /**
     * Asks for a link on an account an admin closed.
     * Objective: nothing is created, so no mail can open it again.
     */
    it('issues no link to a deactivated account', async () => {
      tx.user.update.mockResolvedValue({ id: 'u1', deactivatedAt: new Date() });

      await expect(repository.issue('ada@example.com', {}, 'hash', future, 3)).resolves.toBe(false);

      expect(tx.authToken.create).not.toHaveBeenCalled();
    });

    it('writes to the user row first: that write is what serialises concurrent requests', async () => {
      tx.authToken.count.mockResolvedValue(0);

      await repository.issue('ada@example.com', {}, 'hash', future, 3);

      // An empty `data` would make Prisma skip the UPDATE, and with it the lock.
      expect(tx.user.update).toHaveBeenCalledWith({
        where: { email: 'ada@example.com' },
        data: { updatedAt: expect.any(Date) },
        select: { id: true, role: true, deactivatedAt: true },
      });
    });

    /**
     * Someone asks for a reset link for the super admin.
     * Objective: no link is created, so the mailbox cannot override the server's password.
     */
    it('sends no link to the super admin', async () => {
      tx.user.update.mockResolvedValue({ id: 'u1', role: 'SUPER_ADMIN' });

      await expect(repository.issue('root@example.com', {}, 'hash', future, 3)).resolves.toBe(
        false,
      );

      expect(tx.authToken.create).not.toHaveBeenCalled();
    });

    it('counts only unused, unexpired links of the user', async () => {
      tx.authToken.count.mockResolvedValue(0);

      await repository.issue('ada@example.com', {}, 'hash', future, 3);

      expect(tx.authToken.count).toHaveBeenCalledWith({
        where: {
          userId: 'u1',
          type: 'PASSWORD_RESET',
          usedAt: null,
          expiresAt: { gt: expect.any(Date) },
        },
      });
    });

    it('stores nothing once the address has reached the limit', async () => {
      tx.authToken.count.mockResolvedValue(3);

      await expect(repository.issue('ada@example.com', {}, 'hash', future, 3)).resolves.toBe(false);
      expect(tx.authToken.create).not.toHaveBeenCalled();
    });
  });

  it('consumes a valid link, sets the password, verifies the email and revokes sessions', async () => {
    tx.authToken.updateMany.mockResolvedValue({ count: 1 });
    tx.authToken.findUniqueOrThrow.mockResolvedValue({ userId: 'u1' });

    await expect(repository.complete('hash', 'pw-hash')).resolves.toBe(true);

    expect(tx.authToken.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ token: 'hash', type: 'PASSWORD_RESET', usedAt: null }),
      }),
    );
    expect(tx.authToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u1', type: 'PASSWORD_RESET', usedAt: null },
      data: { usedAt: expect.any(Date) },
    });
    expect(tx.passwordCredential.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: { userId: 'u1', passwordHash: 'pw-hash' } }),
    );
    expect(tx.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { emailVerified: true },
    });
    expect(tx.userSession.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u1' },
      data: { isRevoked: true },
    });
  });

  it('changes nothing when the link is unknown, expired, used or of another type', async () => {
    tx.authToken.updateMany.mockResolvedValue({ count: 0 });

    await expect(repository.complete('hash', 'pw-hash')).resolves.toBe(false);
    expect(tx.passwordCredential.upsert).not.toHaveBeenCalled();
    expect(tx.user.update).not.toHaveBeenCalled();
  });

  it('purges expired tokens, then only unverified client accounts left with nothing', async () => {
    await repository.purge();

    expect(tx.authToken.deleteMany).toHaveBeenCalledWith({
      where: { expiresAt: { lt: expect.any(Date) } },
    });
    expect(tx.user.deleteMany).toHaveBeenCalledWith({
      where: {
        role: 'CLIENT',
        emailVerified: false,
        deactivatedAt: null,
        createdAt: { lt: expect.any(Date) },
        passwordCredential: null,
        accounts: { none: {} },
        tokens: { none: {} },
      },
    });
  });
});
