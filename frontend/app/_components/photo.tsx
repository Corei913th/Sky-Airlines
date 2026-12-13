'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';

export function Photo({
  src,
  alt,
  sizes,
  priority,
  className,
}: Readonly<{ src: string; alt: string; sizes: string; priority?: boolean; className?: string }>) {
  return (
    <span
      className={cn(
        'relative block overflow-hidden bg-linear-to-br from-sky-300 via-blue-500 to-indigo-900',
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        // A photo not delivered yet leaves the gradient instead of a broken image.
        onError={(event) => (event.currentTarget.style.visibility = 'hidden')}
        className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-110"
      />
    </span>
  );
}
