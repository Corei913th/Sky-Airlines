import { Link } from '@/i18n/navigation';

export type FooterLink = { href: string; label: string };

export function FooterColumn({
  title,
  links,
}: Readonly<{ title: string; links: readonly FooterLink[] }>) {
  return (
    <nav aria-label={title} className="border-t border-white/15 pt-6 sm:border-t-0 sm:pt-0">
      <h2 className="mb-2 text-lg font-semibold text-white">{title}</h2>
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="-mx-2 flex min-h-11 items-center rounded-lg px-2 text-base transition-colors hover:text-white active:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
