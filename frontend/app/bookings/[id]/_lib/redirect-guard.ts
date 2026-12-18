// notchpay.co itself or any subdomain of it (checkout, sandbox…).
const NOTCHPAY_HOST = /(^|\.)notchpay\.co$/;

export function isNotchPayUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && NOTCHPAY_HOST.test(url.hostname);
  } catch {
    return false;
  }
}
