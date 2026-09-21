import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PrismaPasswordLinkRepository } from '../persistence/prisma/prisma-password-link.repository';

describe('PrismaPasswordLinkRepository', () => {
  const tx = {
    user: { createMany: jest.fn(), findUniqueOrThrow: jest.fn(), update: jest.fn() },
    authToken: { create: jest.fn(), findUniqueOrThrow: jest.fn(), updateMany: jest.fn() },
    passwordCredential: { upsert: jest.fn() },
    userSession: { updateMany: jest.fn() },
  };
  const prisma = {
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  } as unknown as PrismaService;
  const repository = new PrismaPasswordLinkRepository(prisma);
  const future = new Date(Date.now() + 60_000);

  beforeEach(() => jest.clearAllMocks());

  it('creates the user only if absent, then stores the link', async () => {
    tx.user.findUniqueOrThrow.mockResolvedValue({ id: 'u1' });

    await repository.issue('ada@example.com', { firstName: 'Ada' }, 'hash', future);

    expect(tx.user.createMany).toHaveBeenCalledWith({
      data: [{ email: 'ada@example.com', firstName: 'Ada' }],
      skipDuplicates: true,
    });
    expect(tx.authToken.create).toHaveBeenCalledWith({
      data: { userId: 'u1', token: 'hash', type: 'PASSWORD_RESET', expiresAt: future },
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
});
