import { environmentSchema } from '../schemas/environment.schema';

describe('environmentSchema with Mercy Pay in production', () => {
  const env = {
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://localhost/test',
    DUFFEL_ACCESS_TOKEN: 'duffel_test_x',
    JWT_SECRET: 'x'.repeat(32),
    PAYMENT_PROVIDER: 'MERCYPAY',
    MERCYPAY_SECRET_KEY: 'mp_sandbox_x',
    MERCYPAY_WEBHOOK_SECRET: 'whsec_x',
  };

  it('accepts a sandbox key', () => {
    expect(environmentSchema.safeParse(env).success).toBe(true);
  });

  it.each(['MERCYPAY_SECRET_KEY', 'MERCYPAY_WEBHOOK_SECRET'])('refuses an empty %s', (name) => {
    expect(environmentSchema.safeParse({ ...env, [name]: '' }).success).toBe(false);
  });
});
