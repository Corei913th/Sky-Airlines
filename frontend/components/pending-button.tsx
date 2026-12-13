import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PendingButtonProps = { pending: boolean; pendingLabel: string; children: ReactNode };

export function PendingButton({ pending, pendingLabel, children }: Readonly<PendingButtonProps>) {
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
      {pending ? pendingLabel : children}
    </Button>
  );
}
