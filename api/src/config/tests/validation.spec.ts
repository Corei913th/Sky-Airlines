import { validate } from '../validation';

describe('validate', () => {
  const base = { DATABASE_URL: 'postgresql://u:p@localhost/db', DUFFEL_ACCESS_TOKEN: 'token' };

  it.each([[undefined], ['change-me'], ['x'.repeat(31)]])(
    'rejects JWT_SECRET %p in production',
    (secret) => {
      expect(() => validate({ ...base, NODE_ENV: 'production', JWT_SECRET: secret })).toThrow(
        /JWT_SECRET/,
      );
    },
  );

  it('accepts a JWT_SECRET of 32 characters in production', () => {
    const env = validate({ ...base, NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) });

    expect(env.JWT_SECRET).toHaveLength(32);
  });

  it('keeps the development default outside production', () => {
    expect(() => validate({ ...base, NODE_ENV: 'development' })).not.toThrow();
  });
});
