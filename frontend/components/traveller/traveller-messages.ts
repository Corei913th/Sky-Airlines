// MS is not offered any more but old profiles may hold it.
export const TITLES = ['MR', 'MRS', 'MISS', 'DR'] as const;
export const GENDERS = ['MALE', 'FEMALE'] as const;

// Validation keys, see `messages/*.json`.
export const MISSING = {
  title: 'titleRequired',
  firstName: 'firstNameRequired',
  lastName: 'lastNameRequired',
  dateOfBirth: 'birthDateRequired',
  gender: 'genderRequired',
} as const;
