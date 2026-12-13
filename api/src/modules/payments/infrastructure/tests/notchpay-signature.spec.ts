import { createHmac } from 'node:crypto';
import { isValidNotchPaySignature } from '../notchpay/notchpay-signature';

const sign = (body: Buffer, hash: string) => createHmac('sha256', hash).update(body).digest('hex');

describe('isValidNotchPaySignature', () => {
  const body = Buffer.from('{"type":"payment.complete"}');

  it('accepts the HMAC SHA-256 of the raw body keyed by the webhook hash', () => {
    expect(isValidNotchPaySignature(body, sign(body, 'hsk_test.abc'), 'hsk_test.abc')).toBe(true);
  });

  it('rejects a signature made with another key', () => {
    expect(isValidNotchPaySignature(body, sign(body, 'other'), 'hsk_test.abc')).toBe(false);
  });

  it('rejects a body that was changed after it was signed', () => {
    const signature = sign(body, 'hsk_test.abc');

    expect(
      isValidNotchPaySignature(Buffer.from('{"type":"payment.failed"}'), signature, 'hsk_test.abc'),
    ).toBe(false);
  });

  it.each([undefined, '', 'short'])('rejects the signature %p', (signature) => {
    expect(isValidNotchPaySignature(body, signature, 'hsk_test.abc')).toBe(false);
  });

  it('validates nothing when no webhook hash is configured, even a signature made with the empty key', () => {
    expect(isValidNotchPaySignature(body, sign(body, ''), '')).toBe(false);
  });
});
