// Letters of any alphabet, spaces, hyphens and apostrophes: what the airline accepts in a name.
export const NAME_PATTERN = /^[\p{L} '-]{1,20}$/u;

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
