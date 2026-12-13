import type { ReactNode } from 'react';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AuthBenefit = { icon: LucideIcon; label: string };

type AuthLayoutProps = {
  photo: { src: string; alt: string; position?: string };
  title: string;
  text: string;
  benefits: AuthBenefit[];
  children: ReactNode;
};

export function AuthLayout({ photo, title, text, benefits, children }: Readonly<AuthLayoutProps>) {
  return (
    <div className="grid lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-2">
      {/* First in the DOM so that a phone shows the form before the photo. */}
      <div className="flex items-center justify-center bg-muted/40 px-4 py-12 sm:px-8 [&_[data-slot=button]]:h-11 [&_[data-slot=card-title]]:text-2xl [&_[data-slot=card]]:[--card-spacing:--spacing(7)] [&_input]:h-11">
        {children}
      </div>
      <aside className="relative flex min-h-112 items-end overflow-hidden lg:order-first">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={cn('object-cover', photo.position)}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/50 to-transparent" />
        <div className="relative w-full space-y-4 p-6 text-white sm:p-10">
          <h2 className="font-heading text-3xl font-bold text-balance sm:text-4xl">{title}</h2>
          <p className="max-w-md text-white/90">{text}</p>
          <ul className="space-y-3">
            {benefits.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm font-medium">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
