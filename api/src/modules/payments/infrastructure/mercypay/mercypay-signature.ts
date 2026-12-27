import { createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCE_S = 300;
const Part = { TIME: 't', DIGEST: 'v1' } as const;
// `t=<unix seconds>,v1=<hex>`; two `v1` while a secret is being rotated.
const SIGNATURE_PART = /(t|v1)=([0-9a-f]+)/g;

// HMAC-SHA256 of `<t>.<raw body>`, at most 5 minutes old; an empty secret refuses everything.
export function isSignedByMercyPay(rawBody: Buffer, header: string, secret: string): boolean {
  const parts = [...header.matchAll(SIGNATURE_PART)];
  const time = parts.find(([, key]) => key === Part.TIME)?.[2];
  if (!secret || !time || Math.abs(Date.now() / 1000 - Number(time)) > TOLERANCE_S) return false;
  const expected = Buffer.from(
    createHmac('sha256', secret).update(`${time}.`).update(rawBody).digest('hex'),
  );
  return parts.some(([, key, value = '']) => {
    const given = Buffer.from(value);
    return (
      key === Part.DIGEST && given.length === expected.length && timingSafeEqual(given, expected)
    );
  });
}
