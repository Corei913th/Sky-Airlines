import 'dotenv/config';
import { execSync } from 'node:child_process';

// The journey writes for real, so it gets a database of its own: the configured name plus `_test`.
export default function setup(): void {
  const url = new URL(process.env['DATABASE_URL'] ?? '');
  if (!url.pathname.endsWith('_test')) url.pathname += '_test';
  process.env['DATABASE_URL'] = url.toString();
  process.env['PLATFORM_CURRENCY'] = 'XAF';
  process.env['PLATFORM_FEE_PERCENT'] = '10';
  process.env['LOG_LEVEL'] = 'error';
  // Creates the database if needed and only ever adds the pending migrations.
  execSync('pnpm exec prisma migrate deploy', { stdio: 'inherit' });
}
