import { ERROR_CODE } from '@sky-airlines/contracts';
import { BadGatewayException } from '@nestjs/common';
import type { z } from 'zod';

export function read<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  return parsed.success ? parsed.data : unreadable();
}

export function unreadable(): never {
  throw new BadGatewayException({
    message: 'Payment provider unavailable',
    data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
  });
}

// A webhook's body: `null` when it is not JSON of that shape.
export function parseBody<T>(schema: z.ZodType<T>, rawBody: Buffer): T | null {
  try {
    return schema.safeParse(JSON.parse(rawBody.toString('utf8'))).data ?? null;
  } catch {
    return null;
  }
}
