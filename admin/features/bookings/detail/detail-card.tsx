import type { ReactNode } from 'react';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type DetailCardProps = Readonly<{
  icon: keyof typeof Icons;
  title: string;
  className?: string;
  children: ReactNode;
}>;

export function DetailCard({ icon, title, className, children }: DetailCardProps) {
  const Icon = Icons[icon];
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="text-muted-foreground size-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">{children}</CardContent>
    </Card>
  );
}
