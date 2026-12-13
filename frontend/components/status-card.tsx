import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const TONE_STYLES = {
  default: 'bg-primary/10 text-primary',
  destructive: 'bg-destructive/10 text-destructive',
} as const;

type StatusCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: keyof typeof TONE_STYLES;
  children?: ReactNode;
};

export function StatusCard({
  icon: Icon,
  title,
  description,
  tone = 'default',
  children,
}: Readonly<StatusCardProps>) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="items-center text-center">
        <div
          className={cn(
            'mb-2 flex h-12 w-12 items-center justify-center rounded-full  m-auto',
            TONE_STYLES[tone],
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {children && <CardContent className="flex flex-col gap-2">{children}</CardContent>}
    </Card>
  );
}
