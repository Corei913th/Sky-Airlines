import { validate } from '../validation';

describe('validate', () => {
  const base = { DATABASE_URL: 'postgresql://u:p@localhost/db', DUFFEL_ACCESS_TOKEN: 'token' };
  const notchPay = { NOTCHPAY_PUBLIC_KEY: 'pk_live.key', NOTCHPAY_WEBHOOK_HASH: 'hsk_live.hash' };

  it.each([[undefined], ['change-me'], ['x'.repeat(31)]])(
    'rejects JWT_SECRET %p in production',
    (secret) => {
      expect(() =>
        validate({ ...base, ...notchPay, NODE_ENV: 'production', JWT_SECRET: secret }),
      ).toThrow(/JWT_SECRET/);
    },
  );

  it('accepts a JWT_SECRET of 32 characters in production', () => {
    const env = validate({
      ...base,
      ...notchPay,
      NODE_ENV: 'production',
      JWT_SECRET: 'x'.repeat(32),
    });

    expect(env.JWT_SECRET).toHaveLength(32);
  });

  it.each([
    ['both keys', {}],
    ['the public key', { NOTCHPAY_WEBHOOK_HASH: 'hsk_live.hash' }],
    ['the webhook hash', { NOTCHPAY_PUBLIC_KEY: 'pk_live.key' }],
  ])(
    'rejects a production without %s of NotchPay: it could not be paid, or a webhook not checked',
    (_name, keys) => {
      expect(() =>
        validate({ ...base, ...keys, NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) }),
      ).toThrow(/NOTCHPAY/);
    },
  );

  it('keeps the development default outside production, with no NotchPay key', () => {
    expect(() => validate({ ...base, NODE_ENV: 'development' })).not.toThrow();
  });
});
