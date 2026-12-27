import { paySchema } from '@sky-airlines/contracts';

const paths = (input: unknown): string[] => {
  // Every case accepts the terms, unless it says otherwise.
  const sent = typeof input === 'object' && input ? { acceptTerms: true, ...input } : input;
  const result = paySchema.safeParse(sent);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('paySchema', () => {
  it('accepts a card, which needs nothing more', () => {
    expect(paths({ method: 'CARD' })).toEqual([]);
  });

  it.each(['MTN', 'ORANGE'])(
    'accepts mobile money with %s and a Cameroonian number',
    (operator) => {
      expect(paths({ method: 'MOBILE_MONEY', operator, phone: '+237670000000' })).toEqual([]);
    },
  );

  it.each([
    ['the sandbox success number', '+237670000000'],
    ['an Orange number', '+237699123456'],
    ['a 65x number', '+237655123456'],
    ['an Orange 64x number', '+237640123456'],
    ['an MTN 68x number', '+237680123456'],
  ])('accepts %s', (_name, phone) => {
    expect(paths({ method: 'MOBILE_MONEY', operator: 'MTN', phone })).toEqual([]);
  });

  it.each([
    ['no country code', '670000000'],
    ['no plus', '237670000000'],
    ['a French number', '+33612345678'],
    ['a landline', '+237222123456'],
    ['too short', '+23767000000'],
    ['too long', '+2376700000000'],
    ['spaces', '+237 670 000 000'],
  ])('rejects %s', (_name, phone) => {
    expect(paths({ method: 'MOBILE_MONEY', operator: 'MTN', phone })).toContain('phone');
  });

  it('rejects mobile money without an operator or a number', () => {
    expect(paths({ method: 'MOBILE_MONEY' })).toEqual(
      expect.arrayContaining(['operator', 'phone']),
    );
  });

  it('rejects an operator we do not serve', () => {
    expect(paths({ method: 'MOBILE_MONEY', operator: 'WAVE', phone: '+237670000000' })).toContain(
      'operator',
    );
  });

  it.each([undefined, {}, { method: 'CASH' }, { method: 'BALANCE' }])('rejects %p', (input) => {
    expect(paths(input).length).toBeGreaterThan(0);
  });

  /**
   * Pays without accepting the terms of sale.
   * Objective: nothing is charged unless the box was ticked.
   */
  it.each([undefined, false, 'true'])('rejects terms accepted as %p', (acceptTerms) => {
    expect(paths({ method: 'CARD', acceptTerms })).toContain('acceptTerms');
  });
});
