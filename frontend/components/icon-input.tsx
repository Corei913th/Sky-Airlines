import type { LucideIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type IconInputProps = React.ComponentProps<typeof Input> & { icon: LucideIcon };

export function IconInput({ icon: Icon, className, ...props }: Readonly<IconInputProps>) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input className={cn('pl-8', className)} {...props} />
    </div>
  );
}
