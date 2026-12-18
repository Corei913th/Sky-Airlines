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

  it('accepts sandbox phones with a pk_test key and Cameroonian numbers', () => {
    const env = validate({
      ...base,
      NODE_ENV: 'development',
      NOTCHPAY_PUBLIC_KEY: 'pk_test.key',
      NOTCHPAY_SANDBOX_MTN_PHONE: '+237670000000',
      NOTCHPAY_SANDBOX_ORANGE_PHONE: '+237690000000',
    });

    expect(env.NOTCHPAY_SANDBOX_MTN_PHONE).toBe('+237670000000');
    expect(env.NOTCHPAY_SANDBOX_ORANGE_PHONE).toBe('+237690000000');
  });

  it.each([
    ['MTN', { NOTCHPAY_SANDBOX_MTN_PHONE: '+237670000000' }],
    ['ORANGE', { NOTCHPAY_SANDBOX_ORANGE_PHONE: '+237690000000' }],
  ])('rejects %s sandbox phone when the public key is not a sandbox key', (_op, phoneEnv) => {
    expect(() =>
      validate({
        ...base,
        ...notchPay,
        NODE_ENV: 'production',
        JWT_SECRET: 'x'.repeat(32),
        ...phoneEnv,
      }),
    ).toThrow(/NOTCHPAY_SANDBOX_MTN_PHONE/);
  });

  it.each([
    ['MTN', { NOTCHPAY_SANDBOX_MTN_PHONE: '670000000' }],
    ['ORANGE', { NOTCHPAY_SANDBOX_ORANGE_PHONE: '690000000' }],
  ])('rejects an invalid %s sandbox phone format', (_op, phoneEnv) => {
    expect(() =>
      validate({
        ...base,
        NODE_ENV: 'development',
        NOTCHPAY_PUBLIC_KEY: 'pk_test.key',
        ...phoneEnv,
      }),
    ).toThrow(/NOTCHPAY_SANDBOX_MTN_PHONE/);
  });
});
