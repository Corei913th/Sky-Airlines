import { ERROR_CODE } from '@sky-airlines/contracts';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  NewPassengerProfile,
  PassengerProfile,
  PassengerProfileChanges,
} from '../domain/passenger-profile';
import { PassengerProfileRepository } from '../domain/passenger-profile.repository';

const MAX_PROFILES_PER_USER = 20;
const NOT_FOUND = 'Passenger profile not found';

@Injectable()
export class PassengerProfileService {
  constructor(private readonly profiles: PassengerProfileRepository) {}

  // Soft cap: two requests in the same instant may overshoot by one, which is harmless.
  async create(userId: string, data: NewPassengerProfile): Promise<PassengerProfile> {
    if ((await this.profiles.countByUser(userId)) >= MAX_PROFILES_PER_USER) {
      throw new ConflictException({
        message: `At most ${MAX_PROFILES_PER_USER} passenger profiles`,
        data: { code: ERROR_CODE.PASSENGER_LIMIT },
      });
    }
    return this.profiles.create(userId, data);
  }

  list(userId: string): Promise<PassengerProfile[]> {
    return this.profiles.findAllByUser(userId);
  }

  async get(userId: string, id: string): Promise<PassengerProfile> {
    return orNotFound(await this.profiles.findOne(userId, id));
  }

  // One query for all: the number of queries does not grow with the number of ids.
  async getMany(userId: string, ids: string[]): Promise<PassengerProfile[]> {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return [];

    const found = await this.profiles.findByIds(userId, unique);
    if (found.length !== unique.length)
      throw new NotFoundException({
        message: NOT_FOUND,
        data: { code: ERROR_CODE.PASSENGER_NOT_FOUND },
      });
    return found;
  }

  async update(
    userId: string,
    id: string,
    changes: PassengerProfileChanges,
  ): Promise<PassengerProfile> {
    return orNotFound(await this.profiles.update(userId, id, changes));
  }

  async remove(userId: string, id: string): Promise<void> {
    if (!(await this.profiles.remove(userId, id)))
      throw new NotFoundException({
        message: NOT_FOUND,
        data: { code: ERROR_CODE.PASSENGER_NOT_FOUND },
      });
  }
}

// Someone else's profile answers exactly like a missing one: its existence is not revealed.
function orNotFound<T>(value: T | null): T {
  if (value === null)
    throw new NotFoundException({
      message: NOT_FOUND,
      data: { code: ERROR_CODE.PASSENGER_NOT_FOUND },
    });
  return value;
}
