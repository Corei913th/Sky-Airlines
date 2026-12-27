// The payment providers' own hosts, or any subdomain of them (checkout, demo…).
const PAYMENT_HOST = /(^|\.)(notchpay\.co|mercy-pay\.com)$/;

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

// A provider's card form meant to be shown inside our page, not visited.
const CARD_FORM_PATH = '/integre/';

export function isCardFormUrl(value: string | null): value is string {
  return isPaymentPageUrl(value) && new URL(value).pathname.startsWith(CARD_FORM_PATH);
}
