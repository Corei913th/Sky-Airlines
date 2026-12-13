import { Injectable } from '@nestjs/common';
import type { PassengerProfile as PassengerProfileRow } from '@prisma/client';
import type {
  PassengerProfile,
  PassengerProfileChanges,
} from '../../../../domain/passenger-profile';

/** Converts between the Prisma `PassengerProfile` row and the domain `PassengerProfile`. */
@Injectable()
export class PassengerProfileMapper {
  /**
   * Builds the domain profile from a row, field by field, so a column added later (or the owner's id)
   * never reaches a response by accident.
   *
   * @param row The Prisma row.
   * @returns {PassengerProfile} The profile, with the date of birth as `YYYY-MM-DD`.
   */
  toDomain(row: PassengerProfileRow): PassengerProfile {
    return {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      dateOfBirth: row.dateOfBirth ? row.dateOfBirth.toISOString().slice(0, 10) : null,
      gender: row.gender,
      title: row.title,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  /**
   * Turns profile fields into Prisma data. The date of birth is stored at midnight UTC, so the
   * calendar date does not move with the server's time zone.
   *
   * @param data The fields to store; a date of birth left out stays out.
   * @returns {Omit<T, 'dateOfBirth'> & { dateOfBirth?: Date }} The same fields, with the date of birth as a `Date`.
   */
  toPersistence<T extends PassengerProfileChanges>({
    dateOfBirth,
    ...rest
  }: T): Omit<T, 'dateOfBirth'> & { dateOfBirth?: Date } {
    return dateOfBirth === undefined
      ? rest
      : { ...rest, dateOfBirth: new Date(`${dateOfBirth}T00:00:00Z`) };
  }
}
