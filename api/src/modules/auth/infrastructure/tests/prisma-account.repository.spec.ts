import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { User } from '@/modules/users/domain/entities/user.entity';
import { PrismaAccountRepository } from '../persistence/prisma/prisma-account.repository';

describe('PrismaAccountRepository.createWithPassword', () => {
  const createMany = jest.fn();
  const createCredential = jest.fn();
  const tx = { user: { createMany }, passwordCredential: { create: createCredential } };
  const prisma = {
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  } as unknown as PrismaService;
  const repository = new PrismaAccountRepository(prisma);
  const user = User.create({ email: 'ada@example.com' });

  beforeEach(() => jest.clearAllMocks());

  it('inserts the credential and returns true when the user row was created', async () => {
    createMany.mockResolvedValue({ count: 1 });

    await expect(repository.createWithPassword(user, 'hash')).resolves.toBe(true);
    expect(createMany).toHaveBeenCalledWith(expect.objectContaining({ skipDuplicates: true }));
    expect(createCredential).toHaveBeenCalledWith({
      data: { userId: user.id, passwordHash: 'hash' },
    });
  });

  it('creates no credential and returns false when the email is already taken', async () => {
    createMany.mockResolvedValue({ count: 0 });

    await expect(repository.createWithPassword(user, 'hash')).resolves.toBe(false);
    expect(createCredential).not.toHaveBeenCalled();
  });
});
