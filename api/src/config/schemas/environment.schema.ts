import { CAMEROON_MOBILE_MONEY_REGEX } from '@sky-airlines/contracts';
import { LogLevel } from '../../infrastructure/logger/log-level';
import { NodeEnvironment } from '../node-environment';
import { z } from 'zod';
import { CAMPAY_DEMO_HOST, PaymentProviderName } from '../payment-provider';
import { TRUE, UNSET } from '../env-text';

// NotchPay prefixes every sandbox public key with pk_test; live keys never carry it.
const SANDBOX_KEY_PREFIX = 'pk_test';

/**
 * Zod validation schema for application environment variables.
 * Enforces strong typing and default fallback values for runtime configuration.
 */
const environmentObject = z.object({
  /** Current runtime environment execution mode. */
  NODE_ENV: z.enum(Object.values(NodeEnvironment)).default(NodeEnvironment.Development),

  /** Logging verbosity level for Pino logger. */
  LOG_LEVEL: z.enum(Object.values(LogLevel)).default(LogLevel.Info),

  /** HTTP server port number. */
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  /** Database connection string URL. */
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  /** Duffel Flights API bearer access token. */
  DUFFEL_ACCESS_TOKEN: z.string().min(1, 'DUFFEL_ACCESS_TOKEN is required'),

  /** Currency customers are charged in (ISO 4217). Supplier prices are converted into it; XAF is the FCFA. */
  PLATFORM_CURRENCY: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .default('XAF'),

  /** Platform fee added to the supplier price of a flight, in percent (0 = none). */
  PLATFORM_FEE_PERCENT: z.coerce.number().min(0).max(50).default(5),

  /** Largest total one Mobile Money payment may carry, in PLATFORM_CURRENCY units (the Cameroonian mobile-money cap; cards have none of ours). */
  MOBILE_MONEY_MAX_AMOUNT: z.coerce.number().positive().default(500000),

  /** Who collects the money. Change it only when no payment is under way. */
  PAYMENT_PROVIDER: z.enum(PaymentProviderName).default(PaymentProviderName.NOTCHPAY),

  /** CamPay permanent access token of the app. Empty disables payments when CamPay collects. */
  CAMPAY_TOKEN: z.string().default(''),

  /** CamPay webhook key of the app. Empty rejects every callback. */
  CAMPAY_WEBHOOK_KEY: z.string().default(''),

  /** `https://demo.campay.net` to try, `https://www.campay.net` for real money. */
  CAMPAY_BASE_URL: z.url().default('https://demo.campay.net'),

  /** Optional demo-only MTN test number charged through CamPay instead of the payer's own. */
  CAMPAY_SANDBOX_MTN_PHONE: z.string().default(''),

  /** Optional demo-only Orange test number charged through CamPay instead of the payer's own. */
  CAMPAY_SANDBOX_ORANGE_PHONE: z.string().default(''),

  /** Mercy Pay secret key (`mp_sandbox_…` outside production). Empty leaves payments unavailable. */
  MERCYPAY_SECRET_KEY: z.string().default(''),

  /** Secret of the Mercy Pay webhook endpoint (`whsec_…`). Empty refuses every webhook. */
  MERCYPAY_WEBHOOK_SECRET: z.string().default(''),

  /** NotchPay public key (`pk_test…` outside production): authenticates our calls. Empty disables payments. */
  NOTCHPAY_PUBLIC_KEY: z.string().default(''),

  /** NotchPay webhook hash (`hsk_test…`): the key its webhooks are signed with. Empty rejects every webhook. */
  NOTCHPAY_WEBHOOK_HASH: z.string().default(''),

  /** Optional sandbox-only MTN number sent to NotchPay instead of the payer's own (`pk_test…` keys only). */
  NOTCHPAY_SANDBOX_MTN_PHONE: z.string().default(''),

  /** Optional sandbox-only Orange number sent to NotchPay instead of the payer's own (`pk_test…` keys only). */
  NOTCHPAY_SANDBOX_ORANGE_PHONE: z.string().default(''),

  NOTCHPAY_BASE_URL: z.url().default('https://api.notchpay.co'),

  /** Secret key for JWT signature and verification. */
  JWT_SECRET: z.string().default('your_jwt_secret_key_here'),

  /** Access token lifetime as a duration string (e.g. 15m, 3600s, 1d). */
  JWT_EXPIRATION: z.string().default('15m'),

  /** Refresh token / session lifetime in seconds. */
  REFRESH_TOKEN_TTL: z.coerce.number().int().default(2592000),

  /** Comma-separated browser origins allowed by CORS. */
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  /** Public address of the administration app, for the links in its alert e-mails. */
  ADMIN_URL: z.string().default('http://localhost:3001'),

  /** The only super admin, created or updated at startup. Both or neither. */
  SUPER_ADMIN_EMAIL: z.string().default(''),
  SUPER_ADMIN_PASSWORD: z.string().default(''),

  /** Path scope of the refresh cookie (`/api/auth` behind the reverse proxy). */
  REFRESH_COOKIE_PATH: z.string().default('/api/v1/auth'),

  /** Throttler rate limiting Time-To-Live in milliseconds. */
  THROTTLE_TTL: z.coerce.number().int().default(60000),

  /** Throttler max request limit per TTL window. */
  THROTTLE_LIMIT: z.coerce.number().int().default(10),

  /** SMTP Mail server hostname. */
  MAIL_HOST: z.string().default('localhost'),

  /** SMTP Mail server port. */
  MAIL_PORT: z.coerce.number().int().default(1025),

  /** SMTP Mail server user account. */
  MAIL_USER: z
    .preprocess(
      (val) => (typeof val === 'string' && val !== UNSET && val.trim().length > 0 ? val : null),
      z.string().nullable(),
    )
    .default(null),

  /** SMTP Mail server password. */
  MAIL_PASS: z
    .preprocess(
      (val) => (typeof val === 'string' && val !== UNSET && val.trim().length > 0 ? val : null),
      z.string().nullable(),
    )
    .default(null),

  /** SMTP Mail server TLS/SSL secure flag. */
  MAIL_SECURE: z.preprocess((val) => val === TRUE || val === true, z.boolean()).default(false),

  /** Default email sender address header. */
  MAIL_FROM: z.string().default('"SkyAirlines" <noreply@skyairlines.com>'),

  /** Redis server hostname. */
  REDIS_HOST: z.string().default('localhost'),

  /** Redis server port number. */
  REDIS_PORT: z.coerce.number().int().default(6379),

  /** Redis server auth password. */
  REDIS_PASSWORD: z
    .preprocess(
      (val) => (typeof val === 'string' && val !== UNSET && val.trim().length > 0 ? val : null),
      z.string().nullable(),
    )
    .default(null),

  /** Redis database index (0-15). */
  REDIS_DB: z.coerce.number().int().default(0),

  /** Global key namespace prefix for Redis keys. */
  REDIS_KEY_PREFIX: z.string().default('sky_airlines:'),

  /** Chromium binary Puppeteer drives to render the e-ticket PDF. Empty lets it use its own bundled Chromium (fine outside Docker). */
  PUPPETEER_EXECUTABLE_PATH: z.string().default(''),

  /** Root directory the local file storage provider reads and writes under. */
  STORAGE_LOCAL_PATH: z.string().default('./storage'),
});

// The development default of JWT_SECRET is public: tokens signed with it can be forged by anyone.
export const environmentSchema = environmentObject
  .refine((env) => env.NODE_ENV !== NodeEnvironment.Production || env.JWT_SECRET.length >= 32, {
    message: 'JWT_SECRET must be at least 32 characters in production',
    path: ['JWT_SECRET'],
  })
  // A sandbox payment would buy a real ticket.
  .refine(
    (env) =>
      env.NODE_ENV !== NodeEnvironment.Production ||
      env.PAYMENT_PROVIDER !== PaymentProviderName.MERCYPAY ||
      (env.MERCYPAY_SECRET_KEY.startsWith('mp_live_') && env.MERCYPAY_WEBHOOK_SECRET !== ''),
    {
      message: 'A live MERCYPAY_SECRET_KEY and MERCYPAY_WEBHOOK_SECRET are required in production',
      path: ['MERCYPAY_SECRET_KEY'],
    },
  )
  .refine(
    (env) =>
      env.NODE_ENV !== NodeEnvironment.Production ||
      env.PAYMENT_PROVIDER !== PaymentProviderName.NOTCHPAY ||
      (env.NOTCHPAY_PUBLIC_KEY !== '' && env.NOTCHPAY_WEBHOOK_HASH !== ''),
    {
      message: 'NOTCHPAY_PUBLIC_KEY and NOTCHPAY_WEBHOOK_HASH are required in production',
      path: ['NOTCHPAY_PUBLIC_KEY'],
    },
  )
  .refine(
    (env) =>
      env.NODE_ENV !== NodeEnvironment.Production ||
      env.PAYMENT_PROVIDER !== PaymentProviderName.CAMPAY ||
      (env.CAMPAY_TOKEN !== '' && env.CAMPAY_WEBHOOK_KEY !== ''),
    {
      message: 'CAMPAY_TOKEN and CAMPAY_WEBHOOK_KEY are required in production',
      path: ['CAMPAY_TOKEN'],
    },
  )
  // A demo payment would buy a real ticket.
  .refine(
    (env) =>
      env.NODE_ENV !== NodeEnvironment.Production ||
      env.PAYMENT_PROVIDER !== PaymentProviderName.CAMPAY ||
      new URL(env.CAMPAY_BASE_URL).hostname !== CAMPAY_DEMO_HOST,
    { message: 'CAMPAY_BASE_URL must be the live server in production', path: ['CAMPAY_BASE_URL'] },
  )
  .refine(
    (env) =>
      [
        env.NOTCHPAY_SANDBOX_MTN_PHONE,
        env.NOTCHPAY_SANDBOX_ORANGE_PHONE,
        env.CAMPAY_SANDBOX_MTN_PHONE,
        env.CAMPAY_SANDBOX_ORANGE_PHONE,
      ]
        .filter(Boolean)
        .every((phone) => CAMEROON_MOBILE_MONEY_REGEX.test(phone)),
    {
      message: 'Sandbox phones must match the Cameroonian mobile-money format',
      path: ['NOTCHPAY_SANDBOX_MTN_PHONE'],
    },
  )
  .refine(
    (env) =>
      (!env.CAMPAY_SANDBOX_MTN_PHONE && !env.CAMPAY_SANDBOX_ORANGE_PHONE) ||
      new URL(env.CAMPAY_BASE_URL).hostname === CAMPAY_DEMO_HOST,
    {
      message: 'CamPay sandbox phones can only be used with its demo server',
      path: ['CAMPAY_SANDBOX_MTN_PHONE'],
    },
  )
  .refine(
    (env) =>
      (!env.NOTCHPAY_SANDBOX_MTN_PHONE && !env.NOTCHPAY_SANDBOX_ORANGE_PHONE) ||
      env.NOTCHPAY_PUBLIC_KEY.startsWith(SANDBOX_KEY_PREFIX),
    {
      message: 'Sandbox phones can only be used with a NotchPay sandbox key (pk_test…)',
      path: ['NOTCHPAY_SANDBOX_MTN_PHONE'],
    },
  );

/** Inferred TypeScript type derived from the environment Zod schema. */
export type EnvironmentVariables = z.infer<typeof environmentSchema>;
