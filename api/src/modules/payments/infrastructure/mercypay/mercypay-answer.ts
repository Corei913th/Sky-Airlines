import { ERROR_CODE } from '@sky-airlines/contracts';
import { BadGatewayException } from '@nestjs/common';
import type { z } from 'zod';

// An answer we cannot read may be about money Mercy Pay holds: a 502, never "unknown payment".
export function readAnswer<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (parsed.success) return parsed.data;
  throw new BadGatewayException({
    message: 'Payment provider unavailable',
    data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
  });
}

// A webhook's body: `null` when it is not JSON of that shape.
export function readNotice<T>(schema: z.ZodType<T>, rawBody: Buffer): T | null {
  try {
    return schema.safeParse(JSON.parse(rawBody.toString('utf8'))).data ?? null;
  } catch {
    return null;
  }
}
