import { ACCOUNT_LINKS } from '@/components/account-links';

// The most specific account link wins: /profile/travellers must not light up /profile.
export function activeAccountHref(pathname: string): string | undefined {
  return ACCOUNT_LINKS.map(({ href }) => href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
