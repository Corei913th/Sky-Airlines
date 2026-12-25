// notchpay.co itself or any subdomain of it (checkout, sandbox…).
const NOTCHPAY_HOST = /(^|\.)notchpay\.co$/;

const HTTPS_PROTOCOL = 'https:';

export function isNotchPayUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === HTTPS_PROTOCOL && NOTCHPAY_HOST.test(url.hostname);
  } catch {
    return false;
  }
}
