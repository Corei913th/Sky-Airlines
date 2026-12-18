export const NAME_RULE = 'Lettres, espaces, tirets et apostrophes, 20 caractères maximum';
// Letters of any alphabet, spaces, hyphens and apostrophes: what the airline accepts in a name.
export const NAME_PATTERN = /^[\p{L} '-]{1,20}$/u;

export const TITLE_LABELS = {
  MR: 'Monsieur',
  MRS: 'Madame',
  MISS: 'Mademoiselle',
  DR: 'Docteur',
} as const;

export const GENDER_LABELS = { MALE: 'Homme', FEMALE: 'Femme' } as const;

export const MISSING = {
  title: 'Choisissez une civilité.',
  firstName: 'Indiquez un prénom.',
  lastName: 'Indiquez un nom.',
  dateOfBirth: 'Indiquez une date de naissance.',
  gender: 'Choisissez le sexe.',
} as const;
