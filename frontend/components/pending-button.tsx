import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PendingButtonProps = {
  pending: boolean;
  pendingLabel: string;
  children: ReactNode;
  className?: string;
};

export function PendingButton({
  pending,
  pendingLabel,
  children,
  className,
}: Readonly<PendingButtonProps>) {
  return (
    <Button type="submit" className={cn('w-full', className)} disabled={pending}>
      {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
      {pending ? pendingLabel : children}
    </Button>
  );
}
