import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PassengerProfileMapper } from '../persistence/prisma/mappers/passenger-profile.mapper';
import { PrismaPassengerProfileRepository } from '../persistence/prisma/prisma-passenger-profile.repository';

const row = {
  id: 'p1',
  userId: 'u1',
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: new Date('1990-12-31T00:00:00Z'),
  gender: 'FEMALE',
  title: 'MS',
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

describe('PrismaPassengerProfileRepository', () => {
  const model = {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
  };
  const repository = new PrismaPassengerProfileRepository(
    { passengerProfile: model } as unknown as PrismaService,
    new PassengerProfileMapper(),
  );

  beforeEach(() => jest.clearAllMocks());

  it('stores the date of birth at midnight UTC', async () => {
    model.create.mockResolvedValue(row);

    await repository.create('u1', {
      firstName: 'Ada',
      lastName: 'Lovelace',
      dateOfBirth: '1990-12-31',
    });

    expect(model.create).toHaveBeenCalledWith({
      data: {
        userId: 'u1',
        firstName: 'Ada',
        lastName: 'Lovelace',
        dateOfBirth: new Date('1990-12-31T00:00:00Z'),
      },
    });
  });

  it('looks a profile up by id AND owner', async () => {
    model.findFirst.mockResolvedValue(null);

    await expect(repository.findOne('u2', 'p1')).resolves.toBeNull();
    expect(model.findFirst).toHaveBeenCalledWith({ where: { id: 'p1', userId: 'u2' } });
  });

  it('finds several profiles with one query, restricted to the owner', async () => {
    model.findMany.mockResolvedValue([row]);

    await expect(repository.findByIds('u1', ['p1', 'p2'])).resolves.toHaveLength(1);
    expect(model.findMany).toHaveBeenCalledTimes(1);
    expect(model.findMany).toHaveBeenCalledWith({
      where: { userId: 'u1', id: { in: ['p1', 'p2'] } },
    });
  });

  it('lists only the owner profiles, oldest first', async () => {
    model.findMany.mockResolvedValue([row]);

    await repository.findAllByUser('u1');

    expect(model.findMany).toHaveBeenCalledWith({
      where: { userId: 'u1' },
      orderBy: { createdAt: 'asc' },
    });
  });

  describe('update', () => {
    it('checks the owner in the same statement that writes, then reads the result', async () => {
      model.updateMany.mockResolvedValue({ count: 1 });
      model.findFirst.mockResolvedValue({ ...row, firstName: 'Grace' });

      const updated = await repository.update('u1', 'p1', { firstName: 'Grace' });

      expect(model.updateMany).toHaveBeenCalledWith({
        where: { id: 'p1', userId: 'u1' },
        data: { firstName: 'Grace' },
      });
      expect(updated?.firstName).toBe('Grace');
    });

    it('answers null, and reads nothing, when the profile is not the caller own', async () => {
      model.updateMany.mockResolvedValue({ count: 0 });

      await expect(repository.update('u2', 'p1', { firstName: 'Grace' })).resolves.toBeNull();
      expect(model.findFirst).not.toHaveBeenCalled();
    });

    it('converts a changed date of birth too', async () => {
      model.updateMany.mockResolvedValue({ count: 1 });
      model.findFirst.mockResolvedValue(row);

      await repository.update('u1', 'p1', { dateOfBirth: '2001-02-03' });

      expect(model.updateMany).toHaveBeenCalledWith({
        where: { id: 'p1', userId: 'u1' },
        data: { dateOfBirth: new Date('2001-02-03T00:00:00Z') },
      });
    });
  });

  it('deletes by id AND owner and tells whether something was deleted', async () => {
    model.deleteMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });

    await expect(repository.remove('u1', 'p1')).resolves.toBe(true);
    await expect(repository.remove('u2', 'p1')).resolves.toBe(false);
    expect(model.deleteMany).toHaveBeenLastCalledWith({ where: { id: 'p1', userId: 'u2' } });
  });

  it('counts the profiles of one user', async () => {
    model.count.mockResolvedValue(7);

    await expect(repository.countByUser('u1')).resolves.toBe(7);
    expect(model.count).toHaveBeenCalledWith({ where: { userId: 'u1' } });
  });
});
