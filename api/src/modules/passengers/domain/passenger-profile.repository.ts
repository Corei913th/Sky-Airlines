import type {
  NewPassengerProfile,
  PassengerProfile,
  PassengerProfileChanges,
} from './passenger-profile';

/** Persistence of saved travellers. Every method is scoped to one owner: nobody reaches another user's profile. */
export abstract class PassengerProfileRepository {
  /**
   * Saves a new profile.
   *
   * @param userId The owner.
   * @param data The traveller's details.
   * @returns {Promise<PassengerProfile>} The stored profile.
   */
  abstract create(userId: string, data: NewPassengerProfile): Promise<PassengerProfile>;

  /**
   * Lists the profiles of a user, oldest first.
   *
   * @param userId The owner.
   * @returns {Promise<PassengerProfile[]>} Their profiles, possibly none.
   */
  abstract findAllByUser(userId: string): Promise<PassengerProfile[]>;

  /**
   * Finds one profile of a user.
   *
   * @param userId The owner.
   * @param id The profile's identifier.
   * @returns {Promise<PassengerProfile | null>} The profile, or `null` when it does not exist or belongs to someone else.
   */
  abstract findOne(userId: string, id: string): Promise<PassengerProfile | null>;

  /**
   * Finds several profiles of a user in one query.
   *
   * @param userId The owner.
   * @param ids The profiles' identifiers.
   * @returns {Promise<PassengerProfile[]>} The profiles found, in no particular order; those that do not exist or belong to someone else are left out.
   */
  abstract findByIds(userId: string, ids: string[]): Promise<PassengerProfile[]>;

  /**
   * Changes the given fields of a profile and leaves the others alone.
   *
   * @param userId The owner.
   * @param id The profile's identifier.
   * @param changes The fields to change; at least one.
   * @returns {Promise<PassengerProfile | null>} The updated profile, or `null` when it does not exist or belongs to someone else.
   */
  abstract update(
    userId: string,
    id: string,
    changes: PassengerProfileChanges,
  ): Promise<PassengerProfile | null>;

  /**
   * Deletes a profile. Bookings made with it keep their own copy of the traveller.
   *
   * @param userId The owner.
   * @param id The profile's identifier.
   * @returns {Promise<boolean>} `false` when it does not exist or belongs to someone else.
   */
  abstract remove(userId: string, id: string): Promise<boolean>;

  /**
   * Counts the profiles of a user.
   *
   * @param userId The owner.
   * @returns {Promise<number>} How many profiles they hold.
   */
  abstract countByUser(userId: string): Promise<number>;
}
