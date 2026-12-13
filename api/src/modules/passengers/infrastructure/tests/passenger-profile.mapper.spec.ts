import type { PassengerProfile as PassengerProfileRow } from '@prisma/client';
import { PassengerProfileMapper } from '../persistence/prisma/mappers/passenger-profile.mapper';

const row: PassengerProfileRow = {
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

describe('PassengerProfileMapper', () => {
  const mapper = new PassengerProfileMapper();

  describe('toDomain', () => {
    it('gives the date of birth back as the same calendar date', () => {
      expect(mapper.toDomain(row).dateOfBirth).toBe('1990-12-31');
    });

    it('answers null for a missing date of birth', () => {
      expect(mapper.toDomain({ ...row, dateOfBirth: null }).dateOfBirth).toBeNull();
    });

    it('never exposes the owner', () => {
      expect(mapper.toDomain(row)).not.toHaveProperty('userId');
    });
  });

  describe('toPersistence', () => {
    it('stores the date of birth at midnight UTC', () => {
      expect(mapper.toPersistence({ dateOfBirth: '1990-12-31' }).dateOfBirth).toEqual(
        new Date('1990-12-31T00:00:00Z'),
      );
    });

    it('leaves the other fields alone, and a date of birth that is not given stays out', () => {
      const data = mapper.toPersistence({ firstName: 'Grace' });

      expect(data).toEqual({ firstName: 'Grace' });
      expect(data).not.toHaveProperty('dateOfBirth');
    });
  });
});
