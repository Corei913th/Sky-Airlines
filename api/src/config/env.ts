import 'dotenv/config';
import type { EnvironmentVariables } from './schemas/environment.schema';
import { environmentSchema } from './schemas/environment.schema';
import { LogLevel } from '../infrastructure/logger/log-level';
import { NodeEnvironment } from './node-environment';
import { PaymentProviderName } from './payment-provider';
import { TRUE, UNSET } from './env-text';

/**
 * Global static environment variables object.
 * Loaded from process.env with typed fallbacks for quick access outside NestJS DI context.
 */
const parsedEnv = environmentSchema.safeParse(process.env);

export const ENV: EnvironmentVariables = parsedEnv.success
  ? parsedEnv.data
  : {
      PORT: Number(process.env['PORT']) || 5000,
      NODE_ENV:
        (process.env['NODE_ENV'] as EnvironmentVariables['NODE_ENV']) ||
        NodeEnvironment.Development,
      DATABASE_URL: String(process.env['DATABASE_URL'] || ''),
      DUFFEL_ACCESS_TOKEN: String(process.env['DUFFEL_ACCESS_TOKEN'] || ''),
      LOG_LEVEL: (process.env['LOG_LEVEL'] as EnvironmentVariables['LOG_LEVEL']) || LogLevel.Info,
      PLATFORM_CURRENCY: String(process.env['PLATFORM_CURRENCY'] || 'XAF'),
      PLATFORM_FEE_PERCENT: Number(process.env['PLATFORM_FEE_PERCENT'] ?? 5),
      MOBILE_MONEY_MAX_AMOUNT: Number(
        process.env['MOBILE_MONEY_MAX_AMOUNT'] ||
          (process.env['PAYMENT_PROVIDER'] === PaymentProviderName.MERCYPAY ? 400000 : 500000),
      ),
      PAYMENT_PROVIDER:
        (process.env['PAYMENT_PROVIDER'] as EnvironmentVariables['PAYMENT_PROVIDER']) ||
        PaymentProviderName.NOTCHPAY,
      CAMPAY_TOKEN: String(process.env['CAMPAY_TOKEN'] || ''),
      CAMPAY_WEBHOOK_KEY: String(process.env['CAMPAY_WEBHOOK_KEY'] || ''),
      CAMPAY_BASE_URL: String(process.env['CAMPAY_BASE_URL'] || 'https://demo.campay.net'),
      CAMPAY_SANDBOX_MTN_PHONE: String(process.env['CAMPAY_SANDBOX_MTN_PHONE'] || ''),
      CAMPAY_SANDBOX_ORANGE_PHONE: String(process.env['CAMPAY_SANDBOX_ORANGE_PHONE'] || ''),
      MERCYPAY_SECRET_KEY: String(process.env['MERCYPAY_SECRET_KEY'] || ''),
      MERCYPAY_WEBHOOK_SECRET: String(process.env['MERCYPAY_WEBHOOK_SECRET'] || ''),
      NOTCHPAY_PUBLIC_KEY: String(process.env['NOTCHPAY_PUBLIC_KEY'] || ''),
      NOTCHPAY_WEBHOOK_HASH: String(process.env['NOTCHPAY_WEBHOOK_HASH'] || ''),
      NOTCHPAY_SANDBOX_MTN_PHONE: String(process.env['NOTCHPAY_SANDBOX_MTN_PHONE'] || ''),
      NOTCHPAY_SANDBOX_ORANGE_PHONE: String(process.env['NOTCHPAY_SANDBOX_ORANGE_PHONE'] || ''),
      NOTCHPAY_BASE_URL: String(process.env['NOTCHPAY_BASE_URL'] || 'https://api.notchpay.co'),
      JWT_SECRET: String(process.env['JWT_SECRET'] || 'your_jwt_secret_key_here'),
      JWT_EXPIRATION: String(process.env['JWT_EXPIRATION'] || '15m'),
      REFRESH_TOKEN_TTL: Number(process.env['REFRESH_TOKEN_TTL']) || 2592000,
      FRONTEND_URL: String(process.env['FRONTEND_URL'] || 'http://localhost:5173'),
      ADMIN_URL: String(process.env['ADMIN_URL'] || 'http://localhost:3001'),
      SUPER_ADMIN_EMAIL: String(process.env['SUPER_ADMIN_EMAIL'] || ''),
      SUPER_ADMIN_PASSWORD: String(process.env['SUPER_ADMIN_PASSWORD'] || ''),
      REFRESH_COOKIE_PATH: String(process.env['REFRESH_COOKIE_PATH'] || '/api/v1/auth'),
      THROTTLE_TTL: Number(process.env['THROTTLE_TTL']) || 60000,
      THROTTLE_LIMIT: Number(process.env['THROTTLE_LIMIT']) || 10,
      MAIL_HOST: String(process.env['MAIL_HOST'] || 'localhost'),
      MAIL_PORT: Number(process.env['MAIL_PORT']) || 1025,
      MAIL_USER:
        typeof process.env['MAIL_USER'] === 'string' && process.env['MAIL_USER'] !== UNSET
          ? process.env['MAIL_USER']
          : null,
      MAIL_PASS:
        typeof process.env['MAIL_PASS'] === 'string' && process.env['MAIL_PASS'] !== UNSET
          ? process.env['MAIL_PASS']
          : null,
      MAIL_SECURE: process.env['MAIL_SECURE'] === TRUE,
      MAIL_FROM: String(process.env['MAIL_FROM'] || '"SkyAirlines" <noreply@skyairlines.com>'),
      REDIS_HOST: String(process.env['REDIS_HOST'] || 'localhost'),
      REDIS_PORT: Number(process.env['REDIS_PORT']) || 6379,
      REDIS_PASSWORD:
        typeof process.env['REDIS_PASSWORD'] === 'string' && process.env['REDIS_PASSWORD'] !== UNSET
          ? process.env['REDIS_PASSWORD']
          : null,
      REDIS_DB: Number(process.env['REDIS_DB']) || 0,
      REDIS_KEY_PREFIX: String(process.env['REDIS_KEY_PREFIX'] || 'sky_airlines:'),
      PUPPETEER_EXECUTABLE_PATH: String(process.env['PUPPETEER_EXECUTABLE_PATH'] || ''),
      STORAGE_LOCAL_PATH: String(process.env['STORAGE_LOCAL_PATH'] || './storage'),
    };
