import { createPassengerSchema, updatePassengerSchema } from '@sky-airlines/contracts';

const valid = { firstName: 'Ada', lastName: "O'Brien-Lovelace" };
const accepts = (input: object) => createPassengerSchema.safeParse(input).success;

describe('createPassengerSchema', () => {
  it('accepts a minimal profile and a full one', () => {
    expect(accepts(valid)).toBe(true);
    expect(accepts({ ...valid, dateOfBirth: '1990-12-31', gender: 'FEMALE', title: 'DR' })).toBe(
      true,
    );
  });

  it('accepts accents and trims the names', () => {
    expect(createPassengerSchema.parse({ firstName: '  Zoë ', lastName: 'Müller' })).toEqual({
      firstName: 'Zoë',
      lastName: 'Müller',
    });
  });

  /**
   * What: names no ticket can carry (signs only, another script, look-alike or control characters).
   * Objective: refuse them before payment, not when the airline does.
   */
  it.each(['---', "'", '李', 'Иван', 'محمد', 'Ａｄａ', 'Ada\nDoe', 'Ada 😀', 'Ad\u200Ba', 'Ada×'])(
    'rejects the name %j',
    (firstName) => {
      expect(accepts({ ...valid, firstName })).toBe(false);
    },
  );

  /**
   * What: real names with accents, ligature-free European letters, spaces, hyphens and apostrophes.
   * Objective: the stricter rule must not turn a traveller away.
   */
  it.each(['Ngo Bassa', 'Łukasz', 'Œdipe', 'Søren', "N'Diaye", 'Jean-Éric', 'A'])(
    'accepts the name %s',
    (firstName) => {
      expect(accepts({ ...valid, firstName })).toBe(true);
    },
  );

  it.each([
    ['a name of 21 characters', { firstName: 'a'.repeat(21) }],
    ['a name with a digit', { firstName: 'Ada2' }],
    ['a blank name', { lastName: '   ' }],
    ['a date in the future', { dateOfBirth: '2999-01-01' }],
    ['a date before 1900', { dateOfBirth: '1899-12-31' }],
    ['a malformed date', { dateOfBirth: '31/12/1990' }],
    ['an unknown gender', { gender: 'OTHER' }],
    ['an unknown title', { title: 'LORD' }],
  ])('rejects %s', (_name, input) => {
    expect(accepts({ ...valid, ...input })).toBe(false);
  });

  it('rejects a missing name', () => {
    expect(accepts({ firstName: 'Ada' })).toBe(false);
  });
});

describe('updatePassengerSchema', () => {
  it('accepts any single field', () => {
    expect(updatePassengerSchema.safeParse({ title: 'MR' }).success).toBe(true);
  });

  it('rejects an empty update, which would write nothing', () => {
    expect(updatePassengerSchema.safeParse({}).success).toBe(false);
  });

  it('applies the same rules as creation', () => {
    expect(updatePassengerSchema.safeParse({ firstName: 'a'.repeat(21) }).success).toBe(false);
  });
});
