import { ConflictException, NotFoundException } from '@nestjs/common';
import type { PassengerProfile } from '../../domain/passenger-profile';
import type { PassengerProfileRepository } from '../../domain/passenger-profile.repository';
import { PassengerProfileService } from '../passenger-profile.service';

const profile: PassengerProfile = {
  id: 'p1',
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: '1990-12-31',
  gender: 'FEMALE',
  title: 'MS',
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

describe('PassengerProfileService', () => {
  let profiles: jest.Mocked<PassengerProfileRepository>;
  let service: PassengerProfileService;

  beforeEach(() => {
    profiles = {
      create: jest.fn().mockResolvedValue(profile),
      findAllByUser: jest.fn(),
      findOne: jest.fn(),
      findByIds: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      countByUser: jest.fn().mockResolvedValue(0),
    };
    service = new PassengerProfileService(profiles);
  });

  describe('create', () => {
    it('stores the profile for the caller', async () => {
      await expect(service.create('u1', { firstName: 'Ada', lastName: 'Lovelace' })).resolves.toBe(
        profile,
      );
      expect(profiles.create).toHaveBeenCalledWith('u1', {
        firstName: 'Ada',
        lastName: 'Lovelace',
      });
    });

    it('refuses the 21st profile', async () => {
      profiles.countByUser.mockResolvedValue(20);

      await expect(service.create('u1', { firstName: 'A', lastName: 'B' })).rejects.toThrow(
        ConflictException,
      );
      expect(profiles.create).not.toHaveBeenCalled();
    });

    it('still accepts the 20th', async () => {
      profiles.countByUser.mockResolvedValue(19);

      await expect(service.create('u1', { firstName: 'A', lastName: 'B' })).resolves.toBe(profile);
    });
  });

  it('lists only the profiles of the caller', async () => {
    profiles.findAllByUser.mockResolvedValue([profile]);

    await expect(service.list('u1')).resolves.toEqual([profile]);
    expect(profiles.findAllByUser).toHaveBeenCalledWith('u1');
  });

  describe('getMany', () => {
    it('loads the profiles with one query', async () => {
      profiles.findByIds.mockResolvedValue([profile, { ...profile, id: 'p2' }]);

      await expect(service.getMany('u1', ['p1', 'p2'])).resolves.toHaveLength(2);
      expect(profiles.findByIds).toHaveBeenCalledTimes(1);
      expect(profiles.findByIds).toHaveBeenCalledWith('u1', ['p1', 'p2']);
    });

    it('asks for each id once, however many times it is given', async () => {
      profiles.findByIds.mockResolvedValue([profile]);

      await expect(service.getMany('u1', ['p1', 'p1'])).resolves.toEqual([profile]);
      expect(profiles.findByIds).toHaveBeenCalledWith('u1', ['p1']);
    });

    it('is a 404 as soon as one is missing or belongs to someone else', async () => {
      profiles.findByIds.mockResolvedValue([profile]);

      await expect(service.getMany('u1', ['p1', 'p2'])).rejects.toThrow(NotFoundException);
    });

    it('does not query at all for no ids', async () => {
      await expect(service.getMany('u1', [])).resolves.toEqual([]);
      expect(profiles.findByIds).not.toHaveBeenCalled();
    });
  });

  describe('a profile that is missing or belongs to someone else', () => {
    // The repository answers null/false for both cases, so the API cannot tell them apart.
    it('is a 404 on read', async () => {
      profiles.findOne.mockResolvedValue(null);

      await expect(service.get('u1', 'p1')).rejects.toThrow(NotFoundException);
      expect(profiles.findOne).toHaveBeenCalledWith('u1', 'p1');
    });

    it('is a 404 on update', async () => {
      profiles.update.mockResolvedValue(null);

      await expect(service.update('u1', 'p1', { firstName: 'Grace' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('is a 404 on delete', async () => {
      profiles.remove.mockResolvedValue(false);

      await expect(service.remove('u1', 'p1')).rejects.toThrow(NotFoundException);
    });
  });

  it('returns the updated profile', async () => {
    profiles.update.mockResolvedValue({ ...profile, firstName: 'Grace' });

    await expect(service.update('u1', 'p1', { firstName: 'Grace' })).resolves.toMatchObject({
      firstName: 'Grace',
    });
    expect(profiles.update).toHaveBeenCalledWith('u1', 'p1', { firstName: 'Grace' });
  });

  it('deletes an own profile without returning anything', async () => {
    profiles.remove.mockResolvedValue(true);

    await expect(service.remove('u1', 'p1')).resolves.toBeUndefined();
  });
});
