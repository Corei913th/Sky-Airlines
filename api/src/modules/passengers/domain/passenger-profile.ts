export const GENDERS = ['MALE', 'FEMALE'] as const;
export const TITLES = ['MR', 'MRS', 'MS', 'MISS', 'DR'] as const;
export type Gender = (typeof GENDERS)[number];
export type PassengerTitle = (typeof TITLES)[number];

/** A traveller saved by a user, to be reused on later bookings. */
export interface PassengerProfile {
  id: string;
  firstName: string;
  lastName: string;
  /** `YYYY-MM-DD`: a calendar date, with no time and no time zone. */
  dateOfBirth: string | null;
  gender: Gender | null;
  title: PassengerTitle | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewPassengerProfile {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: Gender;
  title?: PassengerTitle;
}

export type PassengerProfileChanges = Partial<NewPassengerProfile>;
