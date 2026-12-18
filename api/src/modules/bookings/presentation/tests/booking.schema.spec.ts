import { createBookingSchema } from '@sky-airlines/contracts';

const ada = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: '1990-12-31',
  gender: 'FEMALE',
  title: 'MS',
};
const valid = {
  offerId: 'off_0000BAm6abcdef',
  expectedTotal: { amount: '152000', currency: 'xaf' },
  contact: { email: 'ada@example.com', phone: '+237677123456' },
  passengers: [ada],
};
const issues = (input: object) => {
  const result = createBookingSchema.safeParse({ ...valid, ...input });
  return result.success ? [] : result.error.issues.map((i) => i.path.join('.'));
};

describe('createBookingSchema', () => {
  it('accepts a booking, upper-casing the currency', () => {
    expect(createBookingSchema.parse(valid).expectedTotal).toEqual({
      amount: '152000',
      currency: 'XAF',
    });
  });

  it('accepts a saved profile or a traveller typed in, mixed', () => {
    expect(
      issues({ passengers: [{ profileId: '00000000-0000-4000-8000-000000000001' }, ada] }),
    ).toEqual([]);
  });

  it.each([
    ['an offer id that is not one', { offerId: 'garbage' }, 'offerId'],
    [
      'an amount with a sign',
      { expectedTotal: { amount: '-1', currency: 'EUR' } },
      'expectedTotal.amount',
    ],
    ['a bad email', { contact: { email: 'nope', phone: '+237677123456' } }, 'contact.email'],
    ['no traveller', { passengers: [] }, 'passengers'],
    ['18 travellers', { passengers: Array.from({ length: 18 }, () => ada) }, 'passengers'],
  ])('rejects %s', (_name, input, path) => {
    expect(issues(input).some((p) => p.startsWith(path))).toBe(true);
  });

  describe('the contact phone (international format, any country)', () => {
    const phoneIssues = (phone: string) => issues({ contact: { email: 'a@b.co', phone } });

    it.each([
      ['a Cameroonian number', '+237677123456'],
      ['a French number', '+33612345678'],
      ['an American number', '+14155552671'],
    ])('accepts %s', (_name, phone) => {
      expect(phoneIssues(phone)).toEqual([]);
    });

    it.each([
      ['a local number without the country code', '677123456'],
      ['the country code without the plus', '237677123456'],
      ['too few digits', '+1234567'],
      ['too many digits', '+1234567890123456'],
      ['a country code starting with 0', '+0677123456'],
      ['spaces inside', '+237 677 12 34 56'],
    ])('rejects %s', (_name, phone) => {
      expect(phoneIssues(phone)).toContain('contact.phone');
    });
  });

  it('refuses the same saved profile twice in one booking', () => {
    const id = '00000000-0000-4000-8000-000000000001';

    expect(issues({ passengers: [{ profileId: id }, { profileId: id }] })).toContain('passengers');
    expect(
      issues({
        passengers: [{ profileId: id }, { profileId: '00000000-0000-4000-8000-000000000002' }],
      }),
    ).toEqual([]);
  });

  it('needs a date of birth, a gender and a title for a traveller typed in', () => {
    expect(issues({ passengers: [{ firstName: 'Ada', lastName: 'Lovelace' }] })).not.toEqual([]);
  });

  it('refuses a profile id that is not a UUID', () => {
    expect(issues({ passengers: [{ profileId: 'abc' }] })).not.toEqual([]);
  });
});
