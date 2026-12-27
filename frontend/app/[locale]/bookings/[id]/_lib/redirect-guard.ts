// The payment providers' own hosts, or any subdomain of them (checkout, demo…).
const PAYMENT_HOST = /(^|\.)(notchpay\.co|campay\.net|mercy-pay\.com)$/;

const HTTPS_PROTOCOL = 'https:';

export function isPaymentPageUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === HTTPS_PROTOCOL && PAYMENT_HOST.test(url.hostname);
  } catch {
    return false;
  }
}
