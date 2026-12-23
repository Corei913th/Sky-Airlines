import { useTranslations } from 'next-intl';
import type messages from '@/messages/fr.json';
import type { ReactNode } from 'react';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AuthBenefit = { icon: LucideIcon; label: keyof typeof messages.auth.benefits };

type AuthLayoutProps = {
  photo: { src: string; alt: string; position?: string };
  title: string;
  text: string;
  benefits: AuthBenefit[];
  children: ReactNode;
};

export function AuthLayout({ photo, title, text, benefits, children }: Readonly<AuthLayoutProps>) {
  const t = useTranslations('auth.benefits');
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] xl:min-h-[calc(100dvh-5rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center bg-muted/40 px-4 py-6 sm:px-8 sm:py-12 [&_[data-slot=button]]:h-12 [&_[data-slot=button]]:text-base [&_[data-slot=button]]:font-bold [&_[data-slot=card-title]]:text-2xl [&_[data-slot=card-title]]:font-bold sm:[&_[data-slot=card-title]]:text-3xl [&_[data-slot=card]]:shadow-md [&_[data-slot=card]]:[--card-spacing:--spacing(6)] sm:[&_[data-slot=card]]:[--card-spacing:--spacing(7)]">
        {children}
      </div>
      {/* A phone gets the form only: no photo to download on a slow connection. */}
      <aside className="relative hidden min-h-112 items-end overflow-hidden lg:order-first lg:flex">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="50vw"
          className={cn('object-cover', photo.position)}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/50 to-transparent" />
        <div className="relative w-full space-y-4 p-6 text-white sm:p-10">
          <h2 className="font-heading text-3xl font-bold text-balance sm:text-4xl">{title}</h2>
          <p className="max-w-md text-white/90">{text}</p>
          <ul className="space-y-3">
            {benefits.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm font-medium">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                {t(label)}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
