'use client';

import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';

export function BackButton({ fallback, label }: Readonly<{ fallback: string; label: string }>) {
  const router = useRouter();

  // Going back keeps the list's search, filters and page; a page opened directly has no history.
  const back = () => (window.history.length > 1 ? router.back() : router.push(fallback));

  return (
    <Button variant="ghost" className="-ml-2" onClick={back}>
      <Icons.chevronLeft />
      {label}
    </Button>
  );
}
