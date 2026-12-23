'use client';

import type { ReactNode } from 'react';
import { useRedirectIfConnected } from '@/app/[locale]/auth/_lib/use-redirect-if-connected';

export default function AuthSectionLayout({ children }: Readonly<{ children: ReactNode }>) {
  const hidden = useRedirectIfConnected();
  return hidden ? <div className="min-h-[calc(100dvh-4rem)]" aria-busy="true" /> : children;
}
