import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type MobileMenuRowProps = {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  onClick: () => void;
};

export function MobileMenuRow({
  label,
  icon: Icon,
  active,
  onClick,
}: Readonly<MobileMenuRowProps>) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-left text-base font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] active:bg-accent motion-reduce:transition-none motion-reduce:active:scale-100',
        active ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-accent',
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      {label}
    </button>
  );
}
